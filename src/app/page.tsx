"use client";

import { useEffect, useState, useRef} from "react";
import Link from "next/link";
import ThreeDScene from "@/components/three-d-scene";
import AnnotationLayer from "@/components/annotation-layer";
import {
  useSceneStore,
  detectOctant,
  type Octant,
} from "@/store/scene-store";
import { useGeometryStore, type SceneGeometryKind } from "@/store/geometry-store";
import GeometryInspector from "@/components/geometry-inspector";
import {
  BookOpen, Box, Plus, Save, Undo2, Redo2, Upload,
  PanelLeftClose, PanelRightClose, MousePointer2,
  Pencil, Eraser, Highlighter, Hand, Minus,
  ArrowUpRight, Shapes, Type, Ruler, Grid3X3,
  Circle, Square, Eye, Trash2, ZoomIn, ZoomOut,
  RotateCcw, Maximize2, SplitSquareHorizontal,
  FileText, MoreHorizontal, Check, Sparkles,
  Layers, Crosshair, Palette, ChevronDown, X, EyeOff} from "lucide-react";

type Tab = "pdf" | "3d" | "2d";
type Tool = "select" | "pen" | "eraser" | "highlighter" | "hand" | "line" | "arrow" | "shapes" | "text" | "ruler";

const colors = [
  "#FFFFFF", "#EF4444", "#3B82F6", "#22C55E",
  "#FACC15", "#F97316", "#A855F7", "#EC4899",
  "#06B6D4", "#111827"
];

const tools: { id: Tool; label: string; icon: typeof Pencil }[] = [
  { id: "select", label: "Select", icon: MousePointer2 },
  { id: "pen", label: "Pen", icon: Pencil },
  { id: "eraser", label: "Eraser", icon: Eraser },
  { id: "highlighter", label: "Highlighter", icon: Highlighter },
  { id: "hand", label: "Pan", icon: Hand },
  { id: "line", label: "Line", icon: Minus },
  { id: "arrow", label: "Arrow", icon: ArrowUpRight },
  { id: "shapes", label: "Shapes", icon: Shapes },
  { id: "text", label: "Text", icon: Type },
  { id: "ruler", label: "Measure", icon: Ruler },
];

function IconButton({
  icon: Icon,
  label,
  active = false,
  onClick,
  disabled = false,
}: {
  icon: typeof Pencil;
  label: string;
  active?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`icon-button ${active ? "icon-button-active" : ""}`}
    >
      <Icon size={17} strokeWidth={1.8} />
    </button>
  );
}

function PDFPreview() {
  return (
    <div className="pdf-page">
      <div className="pdf-paper">
        <div className="pdf-chapter">CHAPTER 11</div>
        <h2>Three Dimensional Geometry</h2>
        <div className="pdf-rule" />
        <h3>11.1 Introduction</h3>
        <p>
          In three dimensional geometry, we study the position of points,
          lines and planes in three-dimensional space.
        </p>
        <h3>Distance Formula</h3>
        <p>Let A(x₁, y₁, z₁) and B(x₂, y₂, z₂) be two points.</p>
        <div className="pdf-equation">
          AB = √[(x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²]
        </div>
        <div className="pdf-diagram">
          <svg viewBox="0 0 300 170" role="img" aria-label="3D coordinate geometry diagram">
            <defs>
              <marker id="pdfArrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                <path d="M0 0 L6 3 L0 6" fill="none" stroke="#2563eb" />
              </marker>
            </defs>
            <path d="M45 135 L260 135 M45 135 L15 155 M45 135 L45 12"
              stroke="#64748b" fill="none" strokeWidth="1.5" />
            <path d="M45 135 L170 53 L245 135" stroke="#2563eb"
              strokeWidth="2" fill="none" />
            <path d="M45 135 L170 53" stroke="#dc2626" strokeWidth="2.5"
              markerEnd="url(#pdfArrow)" />
            <circle cx="45" cy="135" r="3" fill="#0f172a" />
            <circle cx="170" cy="53" r="4" fill="#dc2626" />
            <text x="31" y="149" fontSize="11" fill="#334155">O</text>
            <text x="177" y="49" fontSize="12" fill="#dc2626">A</text>
            <text x="264" y="139" fontSize="11" fill="#334155">X</text>
            <text x="7" y="165" fontSize="11" fill="#334155">Y</text>
            <text x="50" y="15" fontSize="11" fill="#334155">Z</text>
          </svg>
        </div>
        <div className="pdf-question">
          <strong>Example 1.</strong> Find the distance between the points
          A(1, 2, 3) and B(4, 5, 6).
        </div>
        <div className="pdf-page-number">1</div>
      </div>
    </div>
  );
}

function ThreeDPreview({ distancePointIds, vectorOperation, planeEquation, lineGeometry, sphere, conic, zoomScale, activeTool, activeColor, penSize, interactionMode, setInteractionMode, visualVisibility }: { distancePointIds: [string, string] | null; vectorOperation: "add" | "subtract"; planeEquation: { a: number; b: number; c: number; d: number } | null; lineGeometry: { point: [number, number, number]; direction: [number, number, number] } | null; sphere: { center: [number, number, number]; radius: number } | null; conic: { angle: number; offset: number; visible: boolean }; zoomScale: number; activeTool: Tool; activeColor: string; penSize: number; interactionMode: "3d" | "pen"; setInteractionMode: (mode: "3d" | "pen") => void;
  visualVisibility: {
    vectorOperations: boolean; angle: boolean; crossProduct: boolean;
    projection: boolean; distance: boolean; conic: boolean;
    sphere: boolean; line: boolean; plane: boolean; octant: boolean;
  };
}) {
  return (
    <div className="scene-preview">
      <div className="three-d-canvas">
        <ThreeDScene distancePointIds={distancePointIds} vectorOperation={vectorOperation} planeEquation={planeEquation} lineGeometry={lineGeometry} sphere={sphere} conic={conic} zoomScale={zoomScale} interactionMode={interactionMode} visualVisibility={visualVisibility} />
      </div>
      <AnnotationLayer activeTool={activeTool} color={activeColor} size={penSize} interactionMode={interactionMode} />
      <div
        role="group"
        aria-label="Viewport interaction mode"
        style={{
          position: "absolute",
          top: "12px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          gap: "5px",
          padding: "5px",
          border: "1px solid #40516a",
          borderRadius: "12px",
          background: "rgba(12, 20, 32, 0.96)",
          boxShadow: "0 6px 24px rgba(0,0,0,0.4)",
          backdropFilter: "blur(12px)",
        }}
      >
        <button
          type="button"
          aria-pressed={interactionMode === "3d"}
          style={{
            minWidth: "105px",
            height: "36px",
            padding: "0 12px",
            border: interactionMode === "3d" ? "1px solid #60a5fa" : "1px solid transparent",
            borderRadius: "8px",
            background: interactionMode === "3d" ? "#1d4b78" : "transparent",
            color: interactionMode === "3d" ? "#ffffff" : "#a9bad0",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
          onClick={() => setInteractionMode("3d")}
          title="Enable 3D rotation, pan and zoom"
        >
          ◉ 3D View
        </button>
        <button
          type="button"
          aria-pressed={interactionMode === "pen"}
          style={{
            minWidth: "105px",
            height: "36px",
            padding: "0 12px",
            border: interactionMode === "pen" ? "1px solid #60a5fa" : "1px solid transparent",
            borderRadius: "8px",
            background: interactionMode === "pen" ? "#1d4b78" : "transparent",
            color: interactionMode === "pen" ? "#ffffff" : "#a9bad0",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
          onClick={() => setInteractionMode("pen")}
          title="Enable drawing over the 3D scene"
        >
          ✎ Pen Mode
        </button>
      </div>
      <div className="scene-coordinate-label">
        <Crosshair size={13} /> 3D Coordinate System
      </div>
      <div className="scene-hint">
        Drag to rotate · Scroll to zoom · Right-click drag to pan
      </div>
    </div>
  );
}

export default function Home() {
  const points = useSceneStore((state) => state.points);
  const selectedPointId = useSceneStore((state) => state.selectedPointId);
  const addPoint = useSceneStore((state) => state.addPoint);
  const updatePoint = useSceneStore((state) => state.updatePoint);
  const updatePointPosition = useSceneStore((state) => state.updatePointPosition);
  const deletePoint = useSceneStore((state) => state.deletePoint);
  const selectPoint = useSceneStore((state) => state.selectPoint);
  const resetPoints = useSceneStore((state) => state.resetPoints);
  const clearAllPoints = useSceneStore((state) => state.clearAllPoints);
  const selectedOctant = useSceneStore((state) => state.selectedOctant);
  const setSelectedOctant = useSceneStore((state) => state.setSelectedOctant);
  const selectedPoint = points.find((point) => point.id === selectedPointId) ?? null;
  const selectedPosition = selectedPoint?.position ?? { x: 0, y: 0, z: 0 };

  const geometryObjects = useGeometryStore((state) => state.objects);
  const selectedGeometryIds = useGeometryStore((state) => state.selectedIds);
  const addGeometryObject = useGeometryStore((state) => state.addObject);
  const updateGeometryObject = useGeometryStore((state) => state.updateObject);
  const deleteGeometryObject = useGeometryStore((state) => state.deleteObject);
  const duplicateGeometryObject = useGeometryStore((state) => state.duplicateObject);
  const selectGeometryObject = useGeometryStore((state) => state.selectObject);
  const clearAllGeometry = useGeometryStore((state) => state.clearObjects);


  // Distance tool: defaults to the first two available points.
  const [distancePointAId, setDistancePointAId] = useState("");
  const [distancePointBId, setDistancePointBId] = useState("");
  const defaultDistanceA = points[0]?.id ?? "";
  const distanceAId = points.some((point) => point.id === distancePointAId) ? distancePointAId : defaultDistanceA;
  const distanceBId = points.some((point) => point.id === distancePointBId && point.id !== distanceAId) ? distancePointBId : (points.find((point) => point.id !== distanceAId)?.id ?? "");
  const distancePointA = points.find((point) => point.id === distanceAId) ?? null;
  const distancePointB = points.find((point) => point.id === distanceBId) ?? null;
  const distanceA = distancePointA?.position;
  const distanceB = distancePointB?.position;
  const dx = distanceA && distanceB ? distanceB.x - distanceA.x : 0;
  const dy = distanceA && distanceB ? distanceB.y - distanceA.y : 0;
  const dz = distanceA && distanceB ? distanceB.z - distanceA.z : 0;
  const pointDistance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const [vectorOperation, setVectorOperation] = useState<"add" | "subtract">("add");
  const vectorResult = distanceA && distanceB ? {
    x: vectorOperation === "add" ? distanceA.x + distanceB.x : distanceA.x - distanceB.x,
    y: vectorOperation === "add" ? distanceA.y + distanceB.y : distanceA.y - distanceB.y,
    z: vectorOperation === "add" ? distanceA.z + distanceB.z : distanceA.z - distanceB.z,
  } : null;
  const vectorResultMagnitude = vectorResult
    ? Math.sqrt(vectorResult.x ** 2 + vectorResult.y ** 2 + vectorResult.z ** 2)
    : 0;

  // Dot product and angle between the two selected position vectors.
  const dotProductValue = distanceA && distanceB
    ? distanceA.x * distanceB.x + distanceA.y * distanceB.y + distanceA.z * distanceB.z
    : 0;
  const magnitudeA = distanceA
    ? Math.sqrt(distanceA.x ** 2 + distanceA.y ** 2 + distanceA.z ** 2)
    : 0;
  const magnitudeB = distanceB
    ? Math.sqrt(distanceB.x ** 2 + distanceB.y ** 2 + distanceB.z ** 2)
    : 0;
  const cosineAngle = magnitudeA > 0 && magnitudeB > 0
    ? Math.max(-1, Math.min(1, dotProductValue / (magnitudeA * magnitudeB)))
    : null;
  const angleDegrees = cosineAngle === null
    ? null
    : Math.acos(cosineAngle) * (180 / Math.PI);

  // Cross product A × B (right-handed coordinate system).
  const crossProduct = distanceA && distanceB ? {
    x: distanceA.y * distanceB.z - distanceA.z * distanceB.y,
    y: distanceA.z * distanceB.x - distanceA.x * distanceB.z,
    z: distanceA.x * distanceB.y - distanceA.y * distanceB.x,
  } : null;
  const crossProductMagnitude = crossProduct
    ? Math.sqrt(crossProduct.x ** 2 + crossProduct.y ** 2 + crossProduct.z ** 2)
    : 0;

  // Scalar and vector projections: project A onto B, and B onto A.
  const projectionAOnB = distanceA && distanceB
    ? (distanceB.x ** 2 + distanceB.y ** 2 + distanceB.z ** 2) > 0
      ? {
          x: (dotProductValue / (distanceB.x ** 2 + distanceB.y ** 2 + distanceB.z ** 2)) * distanceB.x,
          y: (dotProductValue / (distanceB.x ** 2 + distanceB.y ** 2 + distanceB.z ** 2)) * distanceB.y,
          z: (dotProductValue / (distanceB.x ** 2 + distanceB.y ** 2 + distanceB.z ** 2)) * distanceB.z,
        }
      : null
    : null;
  const scalarProjectionAOnB = magnitudeB > 0 ? dotProductValue / magnitudeB : null;
  const projectionBOnA = distanceA && distanceB && magnitudeA > 0
    ? {
        x: (dotProductValue / (magnitudeA ** 2)) * distanceA.x,
        y: (dotProductValue / (magnitudeA ** 2)) * distanceA.y,
        z: (dotProductValue / (magnitudeA ** 2)) * distanceA.z,
      }
    : null;
  const scalarProjectionBOnA = magnitudeA > 0 ? dotProductValue / magnitudeA : null;

  // Interactive double-cone section: angle is measured from a horizontal plane.
  const [conicAngle, setConicAngle] = useState(20);
  const [conicOffset, setConicOffset] = useState(0);
  const [conicVisible, setConicVisible] = useState(true);
  const coneHalfAngle = 35;
  const conicType = conicAngle < 0.5
    ? "Circle"
    : Math.abs(conicAngle - (90 - coneHalfAngle)) <= 1
      ? "Parabola"
      : conicAngle < (90 - coneHalfAngle)
        ? "Ellipse"
        : "Hyperbola";
  const conicEquation = `z = ${Number(Math.tan(conicAngle * Math.PI / 180).toFixed(4))}x + ${conicOffset}`;

  // Sphere defined by centre (h, k, l) and radius r.
  const [sphereCenter, setSphereCenter] = useState({ x: 0, y: 0, z: 0 });
  const [sphereRadius, setSphereRadius] = useState(3);
  const [sphereVisible, setSphereVisible] = useState(true);
  const [sphereTestPointId, setSphereTestPointId] = useState("");
  const sphereTestPoint = points.find((point) => point.id === sphereTestPointId) ?? null;
  const sphereTestDistance = sphereTestPoint
    ? Math.hypot(
        sphereTestPoint.position.x - sphereCenter.x,
        sphereTestPoint.position.y - sphereCenter.y,
        sphereTestPoint.position.z - sphereCenter.z,
      )
    : null;
  const spherePointRelation = sphereTestDistance === null || sphereRadius <= 0
    ? null
    : Math.abs(sphereTestDistance - sphereRadius) <= 1e-6
      ? "on"
      : sphereTestDistance < sphereRadius ? "inside" : "outside";
  const sphereSurfaceArea = 4 * Math.PI * sphereRadius ** 2;
  const sphereVolume = (4 / 3) * Math.PI * sphereRadius ** 3;
  const sphereEquation = `(x - (${sphereCenter.x}))² + (y - (${sphereCenter.y}))² + (z - (${sphereCenter.z}))² = ${Number((sphereRadius ** 2).toFixed(4))}`;
  const sphereGeometry = sphereVisible && sphereRadius > 0
    ? { center: [sphereCenter.x, sphereCenter.y, sphereCenter.z] as [number, number, number], radius: sphereRadius }
    : null;

  // 3D line through two selected points and distance from a third point.
  const [linePointAId, setLinePointAId] = useState("");
  const [linePointBId, setLinePointBId] = useState("");
  const [lineTestPointId, setLineTestPointId] = useState("");
  const lineAId = points.some((point) => point.id === linePointAId) ? linePointAId : (points[0]?.id ?? "");
  const lineBId = points.some((point) => point.id === linePointBId && point.id !== lineAId)
    ? linePointBId : (points.find((point) => point.id !== lineAId)?.id ?? "");
  const lineTestPoint = points.find((point) => point.id === lineTestPointId && point.id !== lineAId && point.id !== lineBId)
    ?? points.find((point) => point.id !== lineAId && point.id !== lineBId) ?? null;
  const linePointA = points.find((point) => point.id === lineAId) ?? null;
  const linePointB = points.find((point) => point.id === lineBId) ?? null;
  const lineA = linePointA?.position ?? null;
  const lineB = linePointB?.position ?? null;
  const lineDirection = lineA && lineB
    ? { x: lineB.x - lineA.x, y: lineB.y - lineA.y, z: lineB.z - lineA.z } : null;
  const lineDirectionMagnitude = lineDirection ? Math.hypot(lineDirection.x, lineDirection.y, lineDirection.z) : 0;
  const lineIsValid = Boolean(lineA && lineB && lineDirection && lineDirectionMagnitude > 1e-8);
  const lineGeometry = lineIsValid && lineA && lineDirection
    ? { point: [lineA.x, lineA.y, lineA.z] as [number, number, number], direction: [lineDirection.x, lineDirection.y, lineDirection.z] as [number, number, number] }
    : null;
  const pointToLineDistance = lineIsValid && lineA && lineDirection && lineTestPoint
    ? Math.hypot(
        (lineTestPoint.position.y - lineA.y) * lineDirection.z - (lineTestPoint.position.z - lineA.z) * lineDirection.y,
        (lineTestPoint.position.z - lineA.z) * lineDirection.x - (lineTestPoint.position.x - lineA.x) * lineDirection.z,
        (lineTestPoint.position.x - lineA.x) * lineDirection.y - (lineTestPoint.position.y - lineA.y) * lineDirection.x,
      ) / lineDirectionMagnitude : null;
  const lineParametric = lineA && lineDirection ? [
    `x = ${lineA.x} + λ(${lineDirection.x})`,
    `y = ${lineA.y} + λ(${lineDirection.y})`,
    `z = ${lineA.z} + λ(${lineDirection.z})`,
  ] : [];
  const lineSymmetric = lineA && lineDirection ? [
    lineDirection.x === 0 ? `x = ${lineA.x}` : `(x - ${lineA.x})/${lineDirection.x}`,
    lineDirection.y === 0 ? `y = ${lineA.y}` : `(y - ${lineA.y})/${lineDirection.y}`,
    lineDirection.z === 0 ? `z = ${lineA.z}` : `(z - ${lineA.z})/${lineDirection.z}`,
  ] : [];

  // Plane equation n·x + d = 0 and optional plane through three selected points.
  const [planeMode, setPlaneMode] = useState<"coefficients" | "three-points">("coefficients");
  const [planeCoefficients, setPlaneCoefficients] = useState({ a: 1, b: 1, c: 1, d: -4 });
  const [planePointIds, setPlanePointIds] = useState<[string, string, string]>(["", "", ""]);
  const planeNormal = { x: planeCoefficients.a, y: planeCoefficients.b, z: planeCoefficients.c };
  const planeNormalMagnitude = Math.hypot(planeNormal.x, planeNormal.y, planeNormal.z);
  const planePoints = planePointIds.map((id) => points.find((point) => point.id === id) ?? null);
  const planeHasThreePoints = planePoints.every((point) => point !== null);
  const planeA = planeHasThreePoints ? planePoints[0]!.position : null;
  const planeB = planeHasThreePoints ? planePoints[1]!.position : null;
  const planeC = planeHasThreePoints ? planePoints[2]!.position : null;
  const planeAB = planeA && planeB ? { x: planeB.x-planeA.x, y: planeB.y-planeA.y, z: planeB.z-planeA.z } : null;
  const planeAC = planeA && planeC ? { x: planeC.x-planeA.x, y: planeC.y-planeA.y, z: planeC.z-planeA.z } : null;
  const threePointNormal = planeAB && planeAC ? {
    x: planeAB.y*planeAC.z-planeAB.z*planeAC.y,
    y: planeAB.z*planeAC.x-planeAB.x*planeAC.z,
    z: planeAB.x*planeAC.y-planeAB.y*planeAC.x,
  } : null;
  const threePointNormalMagnitude = threePointNormal ? Math.hypot(threePointNormal.x, threePointNormal.y, threePointNormal.z) : 0;
  const threePointD = planeA && threePointNormal
    ? -(threePointNormal.x*planeA.x + threePointNormal.y*planeA.y + threePointNormal.z*planeA.z)
    : 0;
  const activePlane = planeMode === "three-points" && threePointNormal && threePointNormalMagnitude > 1e-8
    ? { a: threePointNormal.x, b: threePointNormal.y, c: threePointNormal.z, d: threePointD }
    : planeCoefficients;
  const activePlaneNormalMagnitude = Math.hypot(activePlane.a, activePlane.b, activePlane.c);
  const planeIsValid = activePlaneNormalMagnitude > 1e-8;

  const [octantMode, setOctantMode] = useState<"auto" | "manual">("auto");
  const detectedOctant = selectedPoint ? detectOctant(selectedPoint.position) : null;
  const activeOctant = octantMode === "auto" ? detectedOctant : selectedOctant;

  const octantSigns: Record<Octant, string> = {
    1: "(+, +, +)",
    2: "(-, +, +)",
    3: "(-, -, +)",
    4: "(+, -, +)",
    5: "(+, +, -)",
    6: "(-, +, -)",
    7: "(-, -, -)",
    8: "(+, -, -)",
  };

  useEffect(() => {
    if (octantMode === "auto") {
      setSelectedOctant(detectedOctant);
    }
  }, [octantMode, detectedOctant, setSelectedOctant]);

  const [activeTab, setActiveTab] = useState<Tab>("3d");
  const [activeTool, setActiveTool] = useState<Tool>("select");
  const [interactionMode, setInteractionMode] = useState<"3d" | "pen">("3d");

  const [visualVisibility, setVisualVisibility] = useState({
    vectorOperations: true,
    angle: true,
    crossProduct: true,
    projection: true,
    distance: true,
    conic: true,
    sphere: true,
    line: true,
    plane: true,
    octant: true,
  });

  const toggleVisualization = (key: keyof typeof visualVisibility) => {
    setVisualVisibility((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const [zoomLevel, setZoomLevel] = useState(100);
  const canvasContentRef = useRef<HTMLDivElement>(null);
  const [activeColor, setActiveColor] = useState("#FACC15");
  const [penSize, setPenSize] = useState(3);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [splitView, setSplitView] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [fontSize, setFontSize] = useState("18");
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [pdfName, setPdfName] = useState("Three Dimensional Geometry.pdf");

  const tabItems = [
    { id: "pdf" as Tab, label: "PDF Reader", icon: BookOpen },
    { id: "3d" as Tab, label: "3D Mathematics", icon: Box },
    { id: "2d" as Tab, label: "2D Whiteboard", icon: Pencil },
  ];

  const activeToolLabel = tools.find((tool) => tool.id === activeTool)?.label ?? "Select";

  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    setSplitView(false);
  };

  const handlePDFUpload = (file?: File) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      alert("Please select a PDF file.");
      return;
    }
    setPdfName(file.name);
    setActiveTab("pdf");
    setShowUpload(false);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-area">
          <div className="brand-logo"><Box size={21} /></div>
          <div className="brand-copy">
            <span className="brand-name">OUTLIER <b>3D</b></span>
            <span className="brand-subtitle">MATHEMATICS STUDIO</span>
          </div>
        </div>

        <details className="module-menu">
          <summary aria-label="Open mathematics modules">
            <BookOpen size={16} />
            <span>Math Modules</span>
            <ChevronDown className="module-menu-chevron" size={14} />
          </summary>
          <div className="module-menu-dropdown">
            <div className="module-menu-heading">MATHEMATICS WORKSPACE</div>
            <Link href="/" className="module-menu-link">
              <Box size={16} />
              <span>
                <strong>3D Mathematics Board</strong>
                <small>Vectors, points, planes & geometry</small>
              </span>
            </Link>
            <Link href="/calculus" className="module-menu-link">
              <BookOpen size={16} />
              <span>
                <strong>Calculus</strong>
                <small>Calculus visualizations</small>
              </span>
            </Link>
            <Link href="/calculus/gradient" className="module-menu-link">
              <Crosshair size={16} />
              <span>
                <strong>Gradient & Directional Derivatives</strong>
                <small>Gradient field experiments</small>
              </span>
            </Link>
            <Link href="/calculus/curl-divergence" className="module-menu-link">
              <RotateCcw size={16} />
              <span>
                <strong>Curl & Divergence</strong>
                <small>Vector calculus experiments</small>
              </span>
            </Link>
            <Link href="/calculus/double-integrals" className="module-menu-link">
              <Layers size={16} />
              <span>
                <strong>Double Integrals</strong>
                <small>Multivariable integration</small>
              </span>
            </Link>
            <Link href="/equation-graph" className="module-menu-link">
              <Crosshair size={16} />
              <span>
                <strong>Equation Graph Studio</strong>
                <small>Handwritten equations to interactive 3D graphs</small>
              </span>
            </Link>
          </div>
        </details>

        <div className="topbar-center">
          <span className="lesson-name">Untitled Lesson</span>
          <span className="saved-indicator"><span /> Local workspace</span>
        </div>

        <div className="topbar-actions">
          <IconButton icon={Undo2} label="Undo" />
          <IconButton icon={Redo2} label="Redo" />
          <div className="topbar-divider" />
          <button className="top-action" onClick={() => setShowUpload(true)}>
            <Upload size={15} /> Open PDF
          </button>
          <button className="save-button" onClick={() => alert("Lesson saving will be implemented with IndexedDB.")}>
            <Save size={15} /> Save
          </button>
          <IconButton icon={MoreHorizontal} label="More options" />
        </div>
      </header>

      <nav className="workspace-tabs">
        <div className="tab-list">
          {tabItems.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`workspace-tab ${activeTab === tab.id ? "workspace-tab-active" : ""}`}
                onClick={() => switchTab(tab.id)}
              >
                <Icon size={16} />
                {tab.label}
                {activeTab === tab.id && <span className="tab-indicator" />}
              </button>
            );
          })}
          <button className="add-tab" title="New workspace tab" onClick={() => alert("Custom workspace tabs are coming in a later milestone.")}>
            <Plus size={17} />
          </button>
        </div>
        <div className="tabs-right">
          <button className={`view-mode ${splitView ? "view-mode-active" : ""}`} onClick={() => setSplitView(!splitView)}>
            <SplitSquareHorizontal size={15} /> Split View
          </button>
          <span className="workspace-status">WORKSPACE</span>
        </div>
      </nav>

      <div className="editor-toolbar">
        <div className="toolbar-section">
          <span className="toolbar-label">TOOLS</span>
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <IconButton
                key={tool.id}
                icon={Icon}
                label={tool.label}
                active={activeTool === tool.id}
                onClick={() => setActiveTool(tool.id)}
              />
            );
          })}
        </div>

        <div className="toolbar-separator" />

        <div className="toolbar-section color-section">
          <span className="toolbar-label">COLOR</span>
          <div className="color-swatches">
            {colors.slice(0, 7).map((color) => (
              <button
                key={color}
                title={color}
                onClick={() => setActiveColor(color)}
                className={`color-swatch ${activeColor === color ? "color-selected" : ""}`}
                style={{ backgroundColor: color }}
              >
                {activeColor === color && <Check size={12} color={color === "#FFFFFF" ? "#111827" : "#fff"} />}
              </button>
            ))}
          </div>
          <button className="custom-color-button" title="More colors" onClick={() => setShowColorPicker(!showColorPicker)}>
            <Palette size={16} />
          </button>
          {showColorPicker && (
            <div className="color-popover">
              <label>Custom colour</label>
              <input type="color" value={activeColor} onChange={(e) => setActiveColor(e.target.value)} />
              <span>{activeColor.toUpperCase()}</span>
            </div>
          )}
        </div>

        <div className="toolbar-separator" />

        <div className="toolbar-section size-section">
          <span className="toolbar-label">SIZE</span>
          <input
            type="range" min="1" max="20" value={penSize}
            onChange={(e) => setPenSize(Number(e.target.value))}
            aria-label="Pen thickness"
          />
          <span className="size-value">{penSize}px</span>
        </div>

        <div className="toolbar-separator" />

        <div className="toolbar-section typography-section">
          <span className="toolbar-label">TEXT</span>
          <select aria-label="Font size" value={fontSize} onChange={(e) => setFontSize(e.target.value)}>
            <option value="12">12 px</option>
            <option value="14">14 px</option>
            <option value="16">16 px</option>
            <option value="18">18 px</option>
            <option value="24">24 px</option>
            <option value="32">32 px</option>
            <option value="48">48 px</option>
          </select>
          <button className={`format-button ${bold ? "format-active" : ""}`} onClick={() => setBold(!bold)}><b>B</b></button>
          <button className={`format-button ${italic ? "format-active" : ""}`} onClick={() => setItalic(!italic)}><i>I</i></button>
          <button className="format-button" title="Underline"><u>U</u></button>
        </div>

        <div className="toolbar-spacer" />
        <span className="active-tool-status">{activeToolLabel} tool</span>
      </div>

      <div className="editor-body">
        {leftOpen && (
          <aside className="left-sidebar">
            <div className="sidebar-heading">
              <span>TOOLS & OBJECTS</span>
              <IconButton icon={PanelLeftClose} label="Collapse left panel" onClick={() => setLeftOpen(false)} />
            </div>
            <div className="sidebar-group">
              <span className="sidebar-group-label">DRAWING</span>
              {tools.slice(0, 5).map((tool) => {
                const Icon = tool.icon;
                return (
                  <button key={tool.id} className={`sidebar-tool ${activeTool === tool.id ? "sidebar-tool-active" : ""}`} onClick={() => setActiveTool(tool.id)}>
                    <Icon size={16} /> {tool.label}
                    {activeTool === tool.id && <span className="tool-shortcut">ACTIVE</span>}
                  </button>
                );
              })}
            </div>
            <div className="sidebar-group">
              <span className="sidebar-group-label">GEOMETRY</span>
              {[
                { label: "Point", icon: Circle },
                { label: "Line", icon: Minus },
                { label: "Vector", icon: ArrowUpRight },
                { label: "Plane", icon: Square },
                { label: "Solid shapes", icon: Box },
              ].map((item) => {
                const Icon = item.icon;
                return <button key={item.label} className="sidebar-tool" onClick={() => item.label === "Point" ? addPoint() : setActiveTool("select")}>
                  <Icon size={16} /> {item.label}
                </button>;
              })}
            </div>
            <div className="sidebar-group">
              <span className="sidebar-group-label">SCENE</span>
              <button className="sidebar-tool" onClick={() => setShowGrid(!showGrid)}>
                <Grid3X3 size={16} /> Grid
                <span className={`toggle-dot ${showGrid ? "toggle-on" : ""}`} />
              </button>
              <button className="sidebar-tool" onClick={() => setActiveTool("select")}>
                <Crosshair size={16} /> Coordinate axes
              </button>
            </div>
            <div className="sidebar-footer">
              <Sparkles size={15} /> Built for teaching
            </div>
          </aside>
        )}

        <section className="main-workspace">
          {!leftOpen && <button className="reopen-panel left-reopen" onClick={() => setLeftOpen(true)}><PanelLeftClose size={16} /></button>}

          <div className="canvas-header">
            <div>
              <span className="canvas-breadcrumb">WORKSPACE / </span>
              <span className="canvas-current">{splitView ? "Split View" : tabItems.find((t) => t.id === activeTab)?.label}</span>
            </div>
            <div className="canvas-actions">
              <IconButton icon={ZoomOut} label="Zoom out" onClick={() => setZoomLevel((level) => Math.max(25, level - 10))} disabled={zoomLevel <= 25} />
              <span className="zoom-level">{zoomLevel}%</span>
              <IconButton icon={ZoomIn} label="Zoom in" onClick={() => setZoomLevel((level) => Math.min(300, level + 10))} disabled={zoomLevel >= 300} />
              <IconButton icon={RotateCcw} label="Reset view" onClick={() => setZoomLevel(100)} />
              <IconButton
                icon={Maximize2}
                label="Fullscreen"
                onClick={() => {
                  const target = canvasContentRef.current;
                  if (!target) return;
                  if (document.fullscreenElement) {
                    void document.exitFullscreen();
                  } else {
                    void target.requestFullscreen();
                  }
                }}
              />
            </div>
          </div>

          <div ref={canvasContentRef} className={`canvas-content ${splitView ? "split-canvas" : ""}`}>
            {(splitView || activeTab === "pdf") && (
              <section className="canvas-pane pdf-pane">
                <div className="pane-title"><BookOpen size={14} /> PDF READER <span>•</span> {pdfName}</div>
                <div className="pdf-toolbar-mini">
                  <button onClick={() => setShowUpload(true)}><Upload size={13}/> Open PDF</button>
                  <button><ChevronDown size={13}/> Page 1 / 1</button>
                  <button><ZoomOut size={13}/></button>
                  <button>100%</button>
                  <button><ZoomIn size={13}/></button>
                </div>
                <PDFPreview />
              </section>
            )}

            {(splitView || activeTab === "3d" || activeTab === "2d") && (
              <section className={`canvas-pane board-pane ${activeTab === "2d" && !splitView ? "two-d-pane" : ""}`}>
                <div className="pane-title">
                  {activeTab === "2d" && !splitView ? <Pencil size={14}/> : <Box size={14}/>}
                  {activeTab === "2d" && !splitView ? "2D WHITEBOARD" : "3D MATHEMATICS"}
                  <span>•</span> {activeToolLabel}
                </div>
                {activeTab === "2d" && !splitView ? (
                  <div className="whiteboard-surface">
                    <div className="whiteboard-grid" />
                    <div className="whiteboard-welcome">
                      <Pencil size={28}/>
                      <h2>2D Whiteboard</h2>
                      <p>Handwriting canvas engine will be connected next.</p>
                    </div>
                  </div>
                ) : <ThreeDPreview distancePointIds={distanceAId && distanceBId ? [distanceAId, distanceBId] : null} vectorOperation={vectorOperation} planeEquation={planeIsValid && (planeMode === "coefficients" || (planeHasThreePoints && threePointNormalMagnitude > 1e-8)) ? activePlane : null} lineGeometry={lineGeometry} sphere={sphereGeometry} conic={{ angle: conicAngle, offset: conicOffset, visible: conicVisible }} zoomScale={zoomLevel / 100} activeTool={activeTool} activeColor={activeColor} penSize={penSize} interactionMode={interactionMode} setInteractionMode={setInteractionMode} visualVisibility={visualVisibility} />}
              </section>
            )}
          </div>

          <div className="bottom-explorer">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minWidth: 0 }}>
              <div className="explorer-title"><Layers size={15}/> OBJECT EXPLORER</div>
              <button
                type="button"
                title="Remove all points and geometry from the scene"
                onClick={() => {
                  const confirmed = window.confirm(
                    "Clear the entire 3D scene? All points and geometry objects will be removed."
                  );
                  if (!confirmed) return;

                  clearAllPoints();
                  clearAllGeometry();

                  // Hide and reset legacy mathematical previews.
                  setConicVisible(false);
                  setConicAngle(20);
                  setConicOffset(0);

                  setSphereVisible(false);
                  setSphereCenter({ x: 0, y: 0, z: 0 });
                  setSphereRadius(3);
                  setSphereTestPointId("");

                  setLinePointAId("");
                  setLinePointBId("");
                  setLineTestPointId("");

                  setPlaneMode("coefficients");
                  setPlaneCoefficients({ a: 0, b: 0, c: 0, d: 0 });
                  setPlanePointIds(["", "", ""]);

                  setSelectedOctant(null);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 10px",
                  border: "1px solid rgba(248,113,113,0.35)",
                  borderRadius: 7,
                  background: "rgba(248,113,113,0.10)",
                  color: "#F87171",
                  cursor: "pointer",
                  fontSize: 10,
                  fontWeight: 600,
                  whiteSpace: "nowrap"
                }}
              >
                <Trash2 size={12}/> Clear All
              </button>
            </div>
            {points.map((point) => (
              <div
                key={point.id}
                className={`explorer-item ${selectedPointId === point.id ? "explorer-selected" : ""}`}
                style={{ display: "flex", alignItems: "center", gap: 7 }}
              >
                <button
                  type="button"
                  onClick={() => selectPoint(point.id)}
                  title={`${point.name} (${point.position.x}, ${point.position.y}, ${point.position.z})`}
                  style={{ display: "flex", alignItems: "center", gap: 7, flex: 1, minWidth: 0, border: 0, background: "transparent", color: "inherit", cursor: "pointer", textAlign: "left" }}
                >
                  <Circle size={13} fill={point.color} color={point.color}/>
                  {point.name}
                </button>
                <button
                  type="button"
                  title={point.visible ? "Hide point" : "Show point"}
                  aria-label={point.visible ? `Hide ${point.name}` : `Show ${point.name}`}
                  onClick={() => updatePoint(point.id, { visible: !point.visible })}
                  style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer" }}
                >
                  <Eye size={12} style={{ opacity: point.visible ? 1 : 0.35 }}/>
                </button>
                <button
                  type="button"
                  title={`Delete ${point.name}`}
                  aria-label={`Delete ${point.name}`}
                  onClick={() => deletePoint(point.id)}
                  style={{ border: 0, background: "transparent", color: "#F87171", cursor: "pointer" }}
                >
                  <Trash2 size={12}/>
                </button>
              </div>
            ))}

            {geometryObjects.map((object) => (
              <div
                key={object.id}
                className={`explorer-item ${selectedGeometryIds.includes(object.id) ? "explorer-selected" : ""}`}
                style={{ display: "flex", alignItems: "center", gap: 6 }}
              >
                <button
                  type="button"
                  onClick={(event) => selectGeometryObject(object.id, event.ctrlKey || event.metaKey || event.shiftKey)}
                  title={`Select ${object.name} (Ctrl/Cmd-click to multi-select)`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    flex: 1,
                    minWidth: 0,
                    border: 0,
                    background: "transparent",
                    color: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <Circle size={13} color={object.color} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {object.name}
                  </span>
                  <small style={{ opacity: 0.55 }}>{object.kind}</small>
                </button>

                <button
                  type="button"
                  title={object.visible ? "Hide object" : "Show object"}
                  aria-label={object.visible ? `Hide ${object.name}` : `Show ${object.name}`}
                  onClick={() => updateGeometryObject(object.id, { visible: !object.visible })}
                  style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer" }}
                >
                  <Eye size={12} style={{ opacity: object.visible ? 1 : 0.35 }} />
                </button>

                <button
                  type="button"
                  title="Rename object"
                  aria-label={`Rename ${object.name}`}
                  onClick={() => {
                    const name = window.prompt("Rename geometry object:", object.name);
                    if (name?.trim()) updateGeometryObject(object.id, { name: name.trim() });
                  }}
                  style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer", fontSize: 10 }}
                >
                  Rename
                </button>

                <button
                  type="button"
                  title="Duplicate object"
                  aria-label={`Duplicate ${object.name}`}
                  onClick={() => duplicateGeometryObject(object.id)}
                  style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer", fontSize: 10 }}
                >
                  Copy
                </button>

                <button
                  type="button"
                  title="Delete object"
                  aria-label={`Delete ${object.name}`}
                  onClick={() => deleteGeometryObject(object.id)}
                  style={{ border: 0, background: "transparent", color: "#F87171", cursor: "pointer" }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}

            <select
              className="explorer-add"
              aria-label="Add geometry object"
              value=""
              onChange={(event) => {
                if (event.target.value) {
                  addGeometryObject(event.target.value as SceneGeometryKind);
                  event.target.value = "";
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <option value="" disabled>+ Add Geometry</option>
              <option value="circle">Circle</option>
              <option value="ellipse">Ellipse</option>
              <option value="parabola">Parabola</option>
              <option value="hyperbola">Hyperbola</option>
              <option value="sphere">Sphere</option>
              <option value="line">Line</option>
              <option value="plane">Plane</option>
            </select>

            <button className="explorer-add" onClick={addPoint}><Plus size={14}/> Add Point</button>
            <div className="explorer-spacer"/>
            <span className="scene-count">{points.length} POINT{points.length === 1 ? "" : "S"} · {geometryObjects.length} GEOMETRY</span>
          </div>
        </section>

        {rightOpen && (
          <aside className="right-sidebar">
            <div className="sidebar-heading">
              <span>INSPECTOR</span>
              <IconButton icon={PanelRightClose} label="Collapse right panel" onClick={() => setRightOpen(false)} />
            </div>
            {selectedGeometryIds.length > 0 ? (
              <GeometryInspector />
            ) : (
              <>
            <div className="inspector-section">
              <span className="sidebar-group-label">SELECTION</span>
              <div className="selected-object-card">
                <div className="selected-object-icon"><Circle size={18} color={selectedPoint?.color ?? "currentColor"}/></div>
                <div><strong>{selectedPoint?.name ?? "No point selected"}</strong><small>{selectedPoint ? "3D point" : "Select a point in the Object Explorer"}</small></div>
              </div>
            </div>
            <div className="inspector-section">
              <span className="sidebar-group-label">TRANSFORM</span>
              {(["x", "y", "z"] as const).map((axis) => (
                <label className="property-row" key={axis}>
                  <span>{axis.toUpperCase()}</span>
                  <input
                    type="number"
                    step="any"
                    value={selectedPoint ? selectedPosition[axis] : 0}
                    disabled={!selectedPoint}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (!selectedPoint || value === "" || value === "-") return;
                      const number = Number(value);
                      if (Number.isFinite(number)) {
                        updatePointPosition(selectedPoint.id, { [axis]: number });
                      }
                    }}
                  />
                </label>
              ))}
            </div>
            <div className="inspector-section">
              <span className="sidebar-group-label">POSITION VECTOR</span>
              {selectedPoint ? (
                <div style={{
                  marginTop: 8,
                  padding: 11,
                  borderRadius: 8,
                  background: "rgba(34, 197, 94, 0.07)",
                  border: "1px solid rgba(34, 197, 94, 0.2)",
                  fontSize: 11,
                  lineHeight: 1.8,
                }}>
                  <strong style={{ display: "block", color: "#86EFAC", marginBottom: 5 }}>
                    r⃗ {selectedPoint.name.replace("Point ", "")} = O{selectedPoint.name.replace("Point ", "")}
                  </strong>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#E2E8F0", marginBottom: 5 }}>
                    {selectedPosition.x}i + ({selectedPosition.y})j + ({selectedPosition.z})k
                  </div>
                  <div>
                    r⃗ = ({selectedPosition.x}, {selectedPosition.y}, {selectedPosition.z})
                  </div>
                  <div style={{ marginTop: 5, color: "#CBD5E1" }}>
                    |r⃗| = √(x² + y² + z²)
                  </div>
                  <div>
                    |r⃗| = √({selectedPosition.x ** 2} + {selectedPosition.y ** 2} + {selectedPosition.z ** 2})
                  </div>
                  <strong style={{ display: "block", color: "#86EFAC", marginTop: 4 }}>
                    |r⃗| = {Number(Math.sqrt(
                      selectedPosition.x ** 2 +
                      selectedPosition.y ** 2 +
                      selectedPosition.z ** 2
                    ).toFixed(4))}
                  </strong>
                </div>
              ) : (
                <p style={{ fontSize: 11, color: "var(--muted, #94a3b8)" }}>
                  Select a point to view its position vector.
                </p>
              )}
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">VECTOR OPERATIONS</span>
                <button
                  type="button"
                  title={visualVisibility.vectorOperations ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.vectorOperations ? "Hide VECTOR OPERATIONS visualization" : "Show VECTOR OPERATIONS visualization"}
                  onClick={() => toggleVisualization("vectorOperations")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.vectorOperations ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.vectorOperations ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.vectorOperations ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, marginBottom: 10 }}>
                <button type="button" onClick={() => setVectorOperation("add")} style={{ flex: 1, padding: "8px 6px", borderRadius: 7, border: "1px solid", borderColor: vectorOperation === "add" ? "#22C55E" : "var(--border, #30303a)", background: vectorOperation === "add" ? "rgba(34,197,94,0.14)" : "transparent", color: vectorOperation === "add" ? "#86EFAC" : "inherit", cursor: "pointer", fontSize: 11 }}>A + B</button>
                <button type="button" onClick={() => setVectorOperation("subtract")} style={{ flex: 1, padding: "8px 6px", borderRadius: 7, border: "1px solid", borderColor: vectorOperation === "subtract" ? "#A78BFA" : "var(--border, #30303a)", background: vectorOperation === "subtract" ? "rgba(167,139,250,0.14)" : "transparent", color: vectorOperation === "subtract" ? "#C4B5FD" : "inherit", cursor: "pointer", fontSize: 11 }}>A − B</button>
              </div>
              {distancePointA && distancePointB && vectorResult ? (
                <div style={{ padding: 11, borderRadius: 8, background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.18)", fontSize: 11, lineHeight: 1.75 }}>
                  <strong>{distancePointA.name} {vectorOperation === "add" ? "+" : "−"} {distancePointB.name}</strong>
                  <div>A = ({distanceA!.x}, {distanceA!.y}, {distanceA!.z})</div>
                  <div>B = ({distanceB!.x}, {distanceB!.y}, {distanceB!.z})</div>
                  <div>{vectorOperation === "add" ? "A + B" : "A − B"} = ({vectorResult.x}, {vectorResult.y}, {vectorResult.z})</div>
                  <strong>R = {vectorResult.x}i + ({vectorResult.y})j + ({vectorResult.z})k</strong>
                  <div>|R| = √({vectorResult.x ** 2} + {vectorResult.y ** 2} + {vectorResult.z ** 2})</div>
                  <strong>|R| = {Number(vectorResultMagnitude.toFixed(4))}</strong>
                </div>
              ) : <p style={{ fontSize: 11 }}>Add at least two points to calculate vector operations.</p>}
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">SCALAR &amp; VECTOR PROJECTION</span>
                <button
                  type="button"
                  title={visualVisibility.projection ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.projection ? "Hide SCALAR &amp; VECTOR PROJECTION visualization" : "Show SCALAR &amp; VECTOR PROJECTION visualization"}
                  onClick={() => toggleVisualization("projection")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.projection ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.projection ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.projection ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              {distancePointA && distancePointB ? (
                <div style={{ marginTop: 8, padding: 11, borderRadius: 8, background: "rgba(217,70,239,0.07)", border: "1px solid rgba(217,70,239,0.22)", fontSize: 11, lineHeight: 1.75 }}>
                  <strong style={{ display: "block", color: "#F0ABFC", marginBottom: 5 }}>
                    Projection of A onto B
                  </strong>
                  {magnitudeB > 0 && projectionAOnB ? (
                    <>
                      <div>Scalar projection = (A · B) / |B|</div>
                      <div>= {Number(dotProductValue.toFixed(4))} / {Number(magnitudeB.toFixed(4))}</div>
                      <strong style={{ color: "#E9D5FF" }}>
                        compB A = {Number(scalarProjectionAOnB!.toFixed(4))}
                      </strong>
                      <div style={{ marginTop: 5 }}>Vector projection = [(A · B) / |B|²] B</div>
                      <div>projB A = ({Number(projectionAOnB.x.toFixed(4))}, {Number(projectionAOnB.y.toFixed(4))}, {Number(projectionAOnB.z.toFixed(4))})</div>
                      <div>|projB A| = {Number(Math.hypot(projectionAOnB.x, projectionAOnB.y, projectionAOnB.z).toFixed(4))}</div>
                    </>
                  ) : (
                    <div style={{ color: "#FCA5A5" }}>Projection onto B is undefined because B is the zero vector.</div>
                  )}
                  <div style={{ borderTop: "1px solid rgba(217,70,239,0.18)", marginTop: 9, paddingTop: 8 }}>
                    <strong style={{ display: "block", color: "#F0ABFC", marginBottom: 4 }}>
                      Projection of B onto A
                    </strong>
                    {magnitudeA > 0 && projectionBOnA ? (
                      <>
                        <div>Scalar projection = (A · B) / |A|</div>
                        <strong style={{ color: "#E9D5FF" }}>
                          compA B = {Number(scalarProjectionBOnA!.toFixed(4))}
                        </strong>
                        <div>projA B = ({Number(projectionBOnA.x.toFixed(4))}, {Number(projectionBOnA.y.toFixed(4))}, {Number(projectionBOnA.z.toFixed(4))})</div>
                        <div>|projA B| = {Number(Math.hypot(projectionBOnA.x, projectionBOnA.y, projectionBOnA.z).toFixed(4))}</div>
                      </>
                    ) : (
                      <div style={{ color: "#FCA5A5" }}>Projection onto A is undefined because A is the zero vector.</div>
                    )}
                  </div>
                  <div style={{ color: "#94A3B8", marginTop: 7 }}>
                    The projection vector lies along the target vector; the perpendicular segment shows the component of the source vector normal to that target.
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: 11, color: "var(--muted, #94a3b8)" }}>
                  Add at least two points to calculate projections.
                </p>
              )}
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">3D CONIC SECTIONS</span>
                <button
                  type="button"
                  title={visualVisibility.conic ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.conic ? "Hide 3D CONIC SECTIONS visualization" : "Show 3D CONIC SECTIONS visualization"}
                  onClick={() => toggleVisualization("conic")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.conic ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.conic ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.conic ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 10, color: "#CBD5E1", marginTop: 8, marginBottom: 8 }}>
                <input type="checkbox" checked={conicVisible} onChange={(event) => setConicVisible(event.target.checked)} />
                Show cone and cutting plane
              </label>
              <label style={{ display: "block", fontSize: 10, color: "#94A3B8", marginTop: 7 }}>
                Plane inclination: {conicAngle.toFixed(1)}°
                <input type="range" min="0" max="80" step="0.5" value={conicAngle} onChange={(event) => setConicAngle(Number(event.target.value))} style={{ width: "100%", marginTop: 6, accentColor: "#F59E0B" }} />
              </label>
              <label style={{ display: "block", fontSize: 10, color: "#94A3B8", marginTop: 9 }}>
                Plane height / offset: {conicOffset.toFixed(1)}
                <input type="range" min="-3" max="3" step="0.1" value={conicOffset} onChange={(event) => setConicOffset(Number(event.target.value))} style={{ width: "100%", marginTop: 6, accentColor: "#F59E0B" }} />
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 9 }}>
                {([{ label: "Circle", angle: 0 }, { label: "Ellipse", angle: 20 }, { label: "Parabola", angle: 55 }, { label: "Hyperbola", angle: 70 }] as const).map((preset) => (
                  <button key={preset.label} type="button" onClick={() => { setConicAngle(preset.angle); setConicOffset(0); }} style={{ padding: "6px 7px", borderRadius: 6, border: "1px solid", borderColor: conicAngle === preset.angle ? "#F59E0B" : "var(--border, #30303a)", background: conicAngle === preset.angle ? "rgba(245,158,11,0.14)" : "transparent", color: conicAngle === preset.angle ? "#FCD34D" : "inherit", cursor: "pointer", fontSize: 9 }}>{preset.label}</button>
                ))}
              </div>
              <div style={{ marginTop: 10, padding: 10, borderRadius: 8, background: "rgba(245,158,11,0.07)", border: "1px solid rgba(245,158,11,0.2)", fontSize: 10, lineHeight: 1.7, color: "#FDE68A" }}>
                <strong style={{ display: "block", color: "#FCD34D", fontSize: 13 }}>{conicType}</strong>
                <div>Double cone half-angle = {coneHalfAngle}°</div>
                <div>Plane inclination = {conicAngle.toFixed(1)}°</div>
                <div>Plane: {conicEquation}</div>
                <div style={{ color: "#CBD5E1", marginTop: 5 }}>
                  {conicType === "Circle" ? "Plane is perpendicular to the cone axis." :
                   conicType === "Ellipse" ? "Plane cuts one nappe at an angle smaller than the cone generator angle." :
                   conicType === "Parabola" ? "Plane is parallel to a generator of the cone." :
                   "Plane intersects both nappes of the double cone."}
                </div>
              </div>
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">3D SPHERE GEOMETRY</span>
                <button
                  type="button"
                  title={visualVisibility.sphere ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.sphere ? "Hide 3D SPHERE GEOMETRY visualization" : "Show 3D SPHERE GEOMETRY visualization"}
                  onClick={() => toggleVisualization("sphere")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.sphere ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.sphere ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.sphere ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 10, color: "#CBD5E1", marginTop: 8, marginBottom: 8 }}>
                <input type="checkbox" checked={sphereVisible} onChange={(event) => setSphereVisible(event.target.checked)} />
                Show sphere
              </label>
              <div style={{ fontSize: 10, color: "#94A3B8", marginBottom: 6 }}>Centre coordinates (h, k, l)</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 5 }}>
                {(["x", "y", "z"] as const).map((axis) => (
                  <label key={axis} style={{ fontSize: 10, color: "#94A3B8" }}>
                    {axis.toUpperCase()}
                    <input type="number" value={sphereCenter[axis]} onChange={(event) => setSphereCenter((current) => ({ ...current, [axis]: Number(event.target.value) }))} style={{ width: "100%", minWidth: 0, marginTop: 3, padding: "6px 4px", borderRadius: 5, background: "var(--input, #111827)", color: "inherit", border: "1px solid var(--border, #30303a)" }} />
                  </label>
                ))}
              </div>
              <label style={{ display: "block", fontSize: 10, color: "#94A3B8", marginTop: 8 }}>
                Radius (r)
                <input type="number" min="0.01" step="0.5" value={sphereRadius} onChange={(event) => setSphereRadius(Math.max(0, Number(event.target.value)))} style={{ width: "100%", marginTop: 3, padding: "6px 7px", borderRadius: 5, background: "var(--input, #111827)", color: "inherit", border: "1px solid var(--border, #30303a)" }} />
              </label>
              <div style={{ marginTop: 9, padding: 10, borderRadius: 8, background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.22)", fontSize: 10, lineHeight: 1.75, color: "#DDD6FE" }}>
                <strong style={{ display: "block", color: "#C4B5FD" }}>Sphere equation</strong>
                {sphereEquation}
                <div>Centre: ({sphereCenter.x}, {sphereCenter.y}, {sphereCenter.z})</div>
                <div>Diameter = {Number((2 * sphereRadius).toFixed(4))}</div>
                <div>Surface area = 4πr² = {Number(sphereSurfaceArea.toFixed(4))}</div>
                <div>Volume = ⁴⁄₃πr³ = {Number(sphereVolume.toFixed(4))}</div>
                {sphereRadius <= 0 && <div style={{ color: "#FCA5A5" }}>Radius must be greater than zero.</div>}
              </div>
              <div style={{ marginTop: 10, paddingTop: 9, borderTop: "1px solid var(--border, #30303a)" }}>
                <strong style={{ display: "block", fontSize: 10, color: "#C4B5FD", marginBottom: 6 }}>POINT POSITION RELATIVE TO SPHERE</strong>
                <label className="property-row">
                  <span>Test point</span>
                  <select value={sphereTestPointId} onChange={(event) => setSphereTestPointId(event.target.value)}>
                    <option value="">Select point</option>
                    {points.map((point) => <option key={point.id} value={point.id}>{point.name}</option>)}
                  </select>
                </label>
                {sphereTestPoint && sphereTestDistance !== null && spherePointRelation ? (
                  <div style={{ fontSize: 10, color: "#DDD6FE", marginTop: 6, lineHeight: 1.65 }}>
                    <div>Distance from centre = {Number(sphereTestDistance.toFixed(4))}</div>
                    <strong style={{ color: spherePointRelation === "on" ? "#86EFAC" : "#C4B5FD" }}>
                      Point is {spherePointRelation} the sphere
                    </strong>
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 5 }}>Select a point to check whether it is inside, on, or outside the sphere.</div>
                )}
              </div>
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">3D LINE GEOMETRY</span>
                <button
                  type="button"
                  title={visualVisibility.line ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.line ? "Hide 3D LINE GEOMETRY visualization" : "Show 3D LINE GEOMETRY visualization"}
                  onClick={() => toggleVisualization("line")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.line ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.line ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.line ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 7, marginBottom: 6 }}>Select two distinct points to define a line.</div>
              {(["A", "B"] as const).map((label, index) => {
                const value = index === 0 ? lineAId : lineBId;
                const onChange = index === 0 ? setLinePointAId : setLinePointBId;
                const excludedId = index === 0 ? lineBId : lineAId;
                return (
                  <label key={label} className="property-row">
                    <span>Point {label}</span>
                    <select value={value} onChange={(event) => onChange(event.target.value)}>
                      <option value="">Select point</option>
                      {points.filter((point) => point.id !== excludedId).map((point) => (
                        <option key={point.id} value={point.id}>{point.name}</option>
                      ))}
                    </select>
                  </label>
                );
              })}
              {lineIsValid && lineA && lineDirection ? (
                <div style={{ marginTop: 9, padding: 10, borderRadius: 8, background: "rgba(34,197,94,0.07)", border: "1px solid rgba(34,197,94,0.2)", fontSize: 10, lineHeight: 1.75, color: "#CBD5E1" }}>
                  <strong style={{ display: "block", color: "#86EFAC" }}>Direction vector</strong>
                  d = ({lineDirection.x}, {lineDirection.y}, {lineDirection.z})
                  <div>|d| = {Number(lineDirectionMagnitude.toFixed(4))}</div>
                  <strong style={{ display: "block", color: "#86EFAC", marginTop: 6 }}>Vector equation</strong>
                  r = ({lineA.x}, {lineA.y}, {lineA.z}) + λ({lineDirection.x}, {lineDirection.y}, {lineDirection.z})
                  <strong style={{ display: "block", color: "#86EFAC", marginTop: 6 }}>Parametric equations</strong>
                  {lineParametric.map((equation) => <div key={equation}>{equation}</div>)}
                  <strong style={{ display: "block", color: "#86EFAC", marginTop: 6 }}>Symmetric equations</strong>
                  {lineSymmetric.join(" = ")}
                </div>
              ) : (
                <p style={{ fontSize: 10, color: "#FCA5A5", marginTop: 7 }}>Select two distinct points with different coordinates to define a line.</p>
              )}
              <div style={{ marginTop: 10, paddingTop: 9, borderTop: "1px solid var(--border, #30303a)" }}>
                <strong style={{ display: "block", fontSize: 10, color: "#C4B5FD", marginBottom: 6 }}>POINT-TO-LINE DISTANCE</strong>
                <label className="property-row">
                  <span>Test point</span>
                  <select value={lineTestPoint?.id ?? ""} onChange={(event) => setLineTestPointId(event.target.value)}>
                    <option value="">Select point</option>
                    {points.filter((point) => point.id !== lineAId && point.id !== lineBId).map((point) => (
                      <option key={point.id} value={point.id}>{point.name}</option>
                    ))}
                  </select>
                </label>
                {pointToLineDistance !== null ? (
                  <div style={{ fontSize: 10, color: "#DDD6FE", marginTop: 6, lineHeight: 1.6 }}>
                    <div>d(P, L) = |AP × AB| / |AB|</div>
                    <strong style={{ fontSize: 13, color: "#C4B5FD" }}>{Number(pointToLineDistance.toFixed(4))}</strong>
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 5 }}>Add a third point to calculate its perpendicular distance from the line.</div>
                )}
              </div>
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">3D PLANE GEOMETRY</span>
                <button
                  type="button"
                  title={visualVisibility.plane ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.plane ? "Hide 3D PLANE GEOMETRY visualization" : "Show 3D PLANE GEOMETRY visualization"}
                  onClick={() => toggleVisualization("plane")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.plane ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.plane ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.plane ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, marginBottom: 10 }}>
                <button type="button" onClick={() => setPlaneMode("coefficients")} style={{ flex: 1, padding: "7px 5px", borderRadius: 7, border: "1px solid", borderColor: planeMode === "coefficients" ? "#38BDF8" : "var(--border, #30303a)", background: planeMode === "coefficients" ? "rgba(56,189,248,0.13)" : "transparent", color: planeMode === "coefficients" ? "#7DD3FC" : "inherit", cursor: "pointer", fontSize: 10 }}>Equation</button>
                <button type="button" onClick={() => setPlaneMode("three-points")} style={{ flex: 1, padding: "7px 5px", borderRadius: 7, border: "1px solid", borderColor: planeMode === "three-points" ? "#38BDF8" : "var(--border, #30303a)", background: planeMode === "three-points" ? "rgba(56,189,248,0.13)" : "transparent", color: planeMode === "three-points" ? "#7DD3FC" : "inherit", cursor: "pointer", fontSize: 10 }}>3 Points</button>
              </div>
              {planeMode === "coefficients" ? (
                <>
                  <div style={{ fontSize: 11, color: "#CBD5E1", marginBottom: 7 }}>ax + by + cz + d = 0</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 5 }}>
                    {(["a", "b", "c", "d"] as const).map((key) => (
                      <label key={key} style={{ fontSize: 10, color: "#94A3B8" }}>
                        {key}
                        <input type="number" value={planeCoefficients[key]} onChange={(event) => setPlaneCoefficients((current) => ({ ...current, [key]: Number(event.target.value) }))} style={{ width: "100%", minWidth: 0, marginTop: 3, padding: "6px 4px", borderRadius: 5, background: "var(--input, #111827)", color: "inherit", border: "1px solid var(--border, #30303a)" }} />
                      </label>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 10, color: "#94A3B8", marginBottom: 6 }}>Choose three distinct points:</div>
                  {([0, 1, 2] as const).map((index) => (
                    <label key={index} className="property-row">
                      <span>Point {String.fromCharCode(65 + index)}</span>
                      <select value={planePointIds[index]} onChange={(event) => setPlanePointIds((current) => current.map((id, i) => i === index ? event.target.value : id) as [string, string, string])}>
                        <option value="">Select point</option>
                        {points.filter((point) => !planePointIds.some((id, i) => i !== index && id === point.id)).map((point) => (
                          <option key={point.id} value={point.id}>{point.name}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                  {planeHasThreePoints && threePointNormal && threePointNormalMagnitude > 1e-8 ? (
                    <div style={{ fontSize: 10, color: "#CBD5E1", lineHeight: 1.6, marginTop: 7 }}>
                      <div>AB = ({planeAB!.x}, {planeAB!.y}, {planeAB!.z})</div>
                      <div>AC = ({planeAC!.x}, {planeAC!.y}, {planeAC!.z})</div>
                      <div>n = AB × AC = ({threePointNormal.x}, {threePointNormal.y}, {threePointNormal.z})</div>
                      <div>d = −n · A = {Number(threePointD.toFixed(4))}</div>
                    </div>
                  ) : (
                    <p style={{ fontSize: 10, color: "#FCA5A5", marginTop: 6 }}>
                      Select three distinct, non-collinear points to define a plane.
                    </p>
                  )}
                </>
              )}
              <div style={{ marginTop: 9, padding: 10, borderRadius: 8, background: "rgba(56,189,248,0.07)", border: "1px solid rgba(56,189,248,0.2)", fontSize: 11, lineHeight: 1.7 }}>
                {planeMode === "three-points" && (!planeHasThreePoints || !threePointNormal || threePointNormalMagnitude <= 1e-8) ? (
                  <strong style={{ color: "#FCA5A5" }}>A valid plane needs three non-collinear points.</strong>
                ) : planeIsValid ? (
                  <>
                    <strong style={{ display: "block", color: "#7DD3FC" }}>Plane equation</strong>
                    {Number(activePlane.a.toFixed(4))}x + ({Number(activePlane.b.toFixed(4))})y + ({Number(activePlane.c.toFixed(4))})z + ({Number(activePlane.d.toFixed(4))}) = 0
                    <strong style={{ display: "block", color: "#BAE6FD", marginTop: 5 }}>Normal vector</strong>
                    n = ({Number(activePlane.a.toFixed(4))}, {Number(activePlane.b.toFixed(4))}, {Number(activePlane.c.toFixed(4))})
                    <div>|n| = {Number(activePlaneNormalMagnitude.toFixed(4))}</div>
                  </>
                ) : (
                  <strong style={{ color: "#FCA5A5" }}>Normal vector cannot be zero.</strong>
                )}
              </div>
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">CROSS PRODUCT</span>
                <button
                  type="button"
                  title={visualVisibility.crossProduct ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.crossProduct ? "Hide CROSS PRODUCT visualization" : "Show CROSS PRODUCT visualization"}
                  onClick={() => toggleVisualization("crossProduct")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.crossProduct ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.crossProduct ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.crossProduct ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              {distancePointA && distancePointB && crossProduct ? (
                <div style={{ marginTop: 8, padding: 11, borderRadius: 8, background: "rgba(14,165,233,0.07)", border: "1px solid rgba(14,165,233,0.22)", fontSize: 11, lineHeight: 1.75 }}>
                  <strong style={{ display: "block", color: "#7DD3FC", marginBottom: 5 }}>
                    {distancePointA.name} × {distancePointB.name}
                  </strong>
                  <div>A = ({distanceA!.x}, {distanceA!.y}, {distanceA!.z})</div>
                  <div>B = ({distanceB!.x}, {distanceB!.y}, {distanceB!.z})</div>
                  <div style={{ marginTop: 7, color: "#CBD5E1" }}>Using determinant method:</div>
                  <div style={{ fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
                    A × B = | i   j   k |{"\n"}        | {distanceA!.x}   {distanceA!.y}   {distanceA!.z} |{"\n"}        | {distanceB!.x}   {distanceB!.y}   {distanceB!.z} |
                  </div>
                  <div style={{ marginTop: 7 }}>
                    = ({distanceA!.y}×{distanceB!.z} − {distanceA!.z}×{distanceB!.y})i
                  </div>
                  <div>
                    + ({distanceA!.z}×{distanceB!.x} − {distanceA!.x}×{distanceB!.z})j
                  </div>
                  <div>
                    + ({distanceA!.x}×{distanceB!.y} − {distanceA!.y}×{distanceB!.x})k
                  </div>
                  <strong style={{ display: "block", color: "#BAE6FD", marginTop: 6 }}>
                    A × B = ({crossProduct.x}, {crossProduct.y}, {crossProduct.z})
                  </strong>
                  <div style={{ marginTop: 7, color: "#CBD5E1" }}>
                    |A × B| = √({crossProduct.x ** 2} + {crossProduct.y ** 2} + {crossProduct.z ** 2})
                  </div>
                  <strong style={{ display: "block", color: "#86EFAC", marginTop: 3 }}>
                    |A × B| = {Number(crossProductMagnitude.toFixed(4))}
                  </strong>
                  <div style={{ marginTop: 7, color: "#CBD5E1" }}>
                    Area of parallelogram = |A × B| = {Number(crossProductMagnitude.toFixed(4))} square units
                  </div>
                  <div style={{ color: "#94A3B8", marginTop: 4 }}>
                    A × B is perpendicular to both A and B.
                    {crossProductMagnitude < 1e-8 ? " The vectors are parallel (or one is zero), so the cross product is zero." : ""}
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: 11, color: "var(--muted, #94a3b8)" }}>
                  Add at least two points to calculate the cross product.
                </p>
              )}
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">DOT PRODUCT &amp; ANGLE</span>
                <button
                  type="button"
                  title={visualVisibility.angle ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.angle ? "Hide DOT PRODUCT &amp; ANGLE visualization" : "Show DOT PRODUCT &amp; ANGLE visualization"}
                  onClick={() => toggleVisualization("angle")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.angle ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.angle ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.angle ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              {distancePointA && distancePointB ? (
                <div style={{ marginTop: 8, padding: 11, borderRadius: 8, background: "rgba(168,85,247,0.07)", border: "1px solid rgba(168,85,247,0.22)", fontSize: 11, lineHeight: 1.75 }}>
                  <strong style={{ display: "block", color: "#C4B5FD", marginBottom: 5 }}>
                    {distancePointA.name} · {distancePointB.name}
                  </strong>
                  <div>A = ({distanceA!.x}, {distanceA!.y}, {distanceA!.z})</div>
                  <div>B = ({distanceB!.x}, {distanceB!.y}, {distanceB!.z})</div>
                  <div style={{ marginTop: 6, color: "#CBD5E1" }}>
                    A · B = (Ax × Bx) + (Ay × By) + (Az × Bz)
                  </div>
                  <div>
                    = ({distanceA!.x} × {distanceB!.x}) + ({distanceA!.y} × {distanceB!.y}) + ({distanceA!.z} × {distanceB!.z})
                  </div>
                  <strong style={{ display: "block", color: "#E9D5FF", marginTop: 3 }}>
                    A · B = {Number(dotProductValue.toFixed(4))}
                  </strong>
                  <div style={{ marginTop: 8, color: "#CBD5E1" }}>
                    cos θ = (A · B) / (|A| × |B|)
                  </div>
                  <div>|A| = {Number(magnitudeA.toFixed(4))} &nbsp; |B| = {Number(magnitudeB.toFixed(4))}</div>
                  {angleDegrees === null ? (
                    <strong style={{ display: "block", color: "#FCA5A5", marginTop: 5 }}>
                      Angle is undefined when either vector has zero magnitude.
                    </strong>
                  ) : (
                    <>
                      <div>cos θ = {Number(cosineAngle!.toFixed(6))}</div>
                      <strong style={{ display: "block", color: "#86EFAC", fontSize: 16, marginTop: 5 }}>
                        θ = {Number(angleDegrees.toFixed(2))}°
                      </strong>
                      <div style={{ color: "#94A3B8", marginTop: 3 }}>
                        {Math.abs(angleDegrees) < 0.005 ? "Vectors are parallel (same direction)." :
                         Math.abs(angleDegrees - 90) < 0.005 ? "Vectors are perpendicular." :
                         Math.abs(angleDegrees - 180) < 0.005 ? "Vectors are opposite (antiparallel)." :
                         angleDegrees < 90 ? "The angle is acute." : "The angle is obtuse."}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <p style={{ fontSize: 11, color: "var(--muted, #94a3b8)" }}>
                  Add at least two points to calculate the dot product and angle.
                </p>
              )}
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">DISTANCE BETWEEN POINTS</span>
                <button
                  type="button"
                  title={visualVisibility.distance ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.distance ? "Hide DISTANCE BETWEEN POINTS visualization" : "Show DISTANCE BETWEEN POINTS visualization"}
                  onClick={() => toggleVisualization("distance")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.distance ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.distance ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.distance ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              <label className="property-row"><span>Point A</span><select value={distanceAId} disabled={points.length < 2} onChange={(e) => { const id=e.target.value; setDistancePointAId(id); if (id===distanceBId) setDistancePointBId(points.find((point)=>point.id!==id)?.id ?? ""); }}>{points.map((point)=><option key={point.id} value={point.id}>{point.name}</option>)}</select></label>
              <label className="property-row"><span>Point B</span><select value={distanceBId} disabled={points.length < 2} onChange={(e)=>setDistancePointBId(e.target.value)}>{points.filter((point)=>point.id!==distanceAId).map((point)=><option key={point.id} value={point.id}>{point.name}</option>)}</select></label>
              {distancePointA && distancePointB ? (
                <div style={{marginTop:10,padding:11,borderRadius:8,background:"rgba(59,130,246,0.08)",border:"1px solid rgba(59,130,246,0.22)",fontSize:11,lineHeight:1.7}}>
                  <strong style={{display:"block",color:"#93C5FD",marginBottom:5}}>{distancePointA.name} to {distancePointB.name}</strong>
                  <div style={{fontSize:18,fontWeight:700,color:"#E2E8F0",marginBottom:7}}>d = {Number(pointDistance.toFixed(4))}</div>
                  <div>Δx = {distanceB!.x} − {distanceA!.x} = {dx}</div>
                  <div>Δy = {distanceB!.y} − {distanceA!.y} = {dy}</div>
                  <div>Δz = {distanceB!.z} − {distanceA!.z} = {dz}</div>
                  <div style={{marginTop:6,color:"#CBD5E1"}}>d = √(({dx})² + ({dy})² + ({dz})²)</div>
                  <div>d = √({dx*dx} + {dy*dy} + {dz*dz}) = {Number(pointDistance.toFixed(4))}</div>
                </div>
              ) : <p style={{fontSize:11,color:"var(--muted, #94a3b8)",lineHeight:1.5}}>Add at least two points to calculate the distance.</p>}
            </div>

            <div className="inspector-section">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="sidebar-group-label">OCTANT DETECTOR</span>
                <button
                  type="button"
                  title={visualVisibility.octant ? "Hide visualization" : "Show visualization"}
                  aria-label={visualVisibility.octant ? "Hide OCTANT DETECTOR visualization" : "Show OCTANT DETECTOR visualization"}
                  onClick={() => toggleVisualization("octant")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 28,
                    height: 26,
                    flexShrink: 0,
                    borderRadius: 6,
                    border: "1px solid var(--border, #30303a)",
                    background: visualVisibility.octant ? "rgba(34,197,94,0.10)" : "rgba(148,163,184,0.10)",
                    color: visualVisibility.octant ? "#86EFAC" : "#94A3B8",
                    cursor: "pointer"
                  }}
                >
                  {visualVisibility.octant ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>

              <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                <button
                  type="button"
                  onClick={() => setOctantMode("auto")}
                  style={{
                    flex: 1,
                    padding: "7px 8px",
                    borderRadius: 7,
                    border: "1px solid",
                    borderColor: octantMode === "auto" ? "#8B5CF6" : "var(--border, #30303a)",
                    background: octantMode === "auto" ? "rgba(139, 92, 246, 0.16)" : "transparent",
                    color: octantMode === "auto" ? "#C4B5FD" : "inherit",
                    cursor: "pointer",
                    fontSize: 11,
                  }}
                >
                  Auto Detect
                </button>
                <button
                  type="button"
                  onClick={() => setOctantMode("manual")}
                  style={{
                    flex: 1,
                    padding: "7px 8px",
                    borderRadius: 7,
                    border: "1px solid",
                    borderColor: octantMode === "manual" ? "#8B5CF6" : "var(--border, #30303a)",
                    background: octantMode === "manual" ? "rgba(139, 92, 246, 0.16)" : "transparent",
                    color: octantMode === "manual" ? "#C4B5FD" : "inherit",
                    cursor: "pointer",
                    fontSize: 11,
                  }}
                >
                  Manual Select
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6 }}>
                {([1, 2, 3, 4, 5, 6, 7, 8] as Octant[]).map((octant) => (
                  <button
                    key={octant}
                    type="button"
                    title={`Octant ${octant}: ${octantSigns[octant]}`}
                    onClick={() => {
                      setOctantMode("manual");
                      setSelectedOctant(octant);
                    }}
                    style={{
                      padding: "9px 3px",
                      borderRadius: 7,
                      border: "1px solid",
                      borderColor: activeOctant === octant ? "#A78BFA" : "var(--border, #30303a)",
                      background: activeOctant === octant ? "rgba(139, 92, 246, 0.2)" : "rgba(255,255,255,0.025)",
                      color: activeOctant === octant ? "#DDD6FE" : "inherit",
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: activeOctant === octant ? 700 : 500,
                    }}
                  >
                    {["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][octant - 1]}
                  </button>
                ))}
              </div>

              <div style={{
                marginTop: 10,
                padding: 10,
                borderRadius: 8,
                background: "rgba(139, 92, 246, 0.08)",
                border: "1px solid rgba(139, 92, 246, 0.2)",
                fontSize: 11,
                lineHeight: 1.6,
              }}>
                {activeOctant !== null ? (
                  <>
                    <strong style={{ display: "block", color: "#C4B5FD", marginBottom: 3 }}>
                      Octant {["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][activeOctant - 1]}
                    </strong>
                    <span>Sign pattern: {octantSigns[activeOctant]}</span>
                    <br />
                    <span>
                      {octantMode === "auto"
                        ? `Automatically detected from ${selectedPoint?.name ?? "selected point"}.`
                        : "Manually selected for teaching."}
                    </span>
                  </>
                ) : (
                  <>
                    <strong style={{ display: "block", marginBottom: 3 }}>Point is on a coordinate plane</strong>
                    <span>
                      At least one coordinate is zero, so the selected point does not belong to any octant.
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="inspector-section">
              <span className="sidebar-group-label">APPEARANCE</span>
              <div className="property-row"><span>Visible</span><button className="visibility-button" disabled={!selectedPoint} onClick={() => selectedPoint && updatePoint(selectedPoint.id, { visible: !selectedPoint.visible })}><Eye size={14}/> {selectedPoint?.visible ? "On" : "Off"}</button></div>
              <div className="property-row"><span>Colour</span><input type="color" value={selectedPoint?.color ?? "#FACC15"} disabled={!selectedPoint} aria-label="Point colour" onChange={(e) => selectedPoint && updatePoint(selectedPoint.id, { color: e.target.value })}/></div>
              <div className="property-row"><span>Opacity</span><span className="property-value">100%</span></div>
            </div>
            <div className="inspector-section">
              <span className="sidebar-group-label">EQUATION</span>
              <div className="equation-box">x² + y² + z² = r²</div>
            </div>
            <div className="inspector-footer">
              <button onClick={() => { resetPoints(); setOctantMode("auto"); }}><RotateCcw size={14}/> Reset scene</button>
              <button disabled={!selectedPoint || points.length <= 1} title={points.length <= 1 ? "Keep at least one point in the scene" : "Delete selected point"} onClick={() => selectedPoint && deletePoint(selectedPoint.id)}><Trash2 size={14}/> Delete point</button>
            </div>
              </>
            )}
          </aside>
        )}
        {!rightOpen && <button className="reopen-panel right-reopen" onClick={() => setRightOpen(true)}><PanelRightClose size={16}/></button>}
      </div>

      <footer className="statusbar">
        <div><span className="status-online"/> Ready <span className="status-divider">|</span> {activeTab.toUpperCase()} MODE</div>
        <div className="status-center">Outlier Mathematics Studio <span>v0.1.0</span></div>
        <div> {penSize}px <span className="status-divider">|</span> {activeColor.toUpperCase()} <span className="status-divider">|</span> {showGrid ? "GRID ON" : "GRID OFF"}</div>
      </footer>

      {showUpload && (
        <div className="modal-backdrop" onClick={() => setShowUpload(false)}>
          <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading"><div><FileText size={19}/> <strong>Open PDF Book</strong></div><button onClick={() => setShowUpload(false)}><X size={18}/></button></div>
            <label className="upload-dropzone">
              <Upload size={30}/>
              <strong>Choose a PDF file</strong>
              <span>Select a mathematics book or lesson PDF</span>
              <input type="file" accept="application/pdf" onChange={(e) => handlePDFUpload(e.target.files?.[0])}/>
            </label>
            <p className="modal-note">PDF rendering and annotation saving will be enabled in the PDF engine milestone.</p>
          </div>
        </div>
      )}
    </main>
  );
}
