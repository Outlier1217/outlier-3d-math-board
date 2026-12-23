"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Eye, EyeOff, Shapes } from "lucide-react";
import {
  useGeometryStore,
  type GeometryParams,
  type SceneGeometryKind,
  type SceneGeometryObject,
} from "@/store/geometry-store";

type ScalarKey = "a" | "b" | "rotation" | "extent";
type VectorKey = "center" | "point" | "direction" | "plane";
type VectorValue = [number, number, number] | [number, number, number, number];

const kindLabels: Record<SceneGeometryKind, string> = {
  circle: "Circle",
  ellipse: "Ellipse",
  parabola: "Parabola",
  hyperbola: "Hyperbola",
  sphere: "Sphere",
  line: "Line",
  plane: "Plane",
};

function sharedNumber(values: number[]): number | undefined {
  if (values.length === 0) return undefined;
  return values.every((value) => Object.is(value, values[0])) ? values[0] : undefined;
}

function sharedString(values: string[]): string | undefined {
  if (values.length === 0) return undefined;
  return values.every((value) => value === values[0]) ? values[0] : undefined;
}

function NumberField({
  label,
  value,
  onChange,
  min,
  step = "any",
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number) => void;
  min?: number;
  step?: number | "any";
}) {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));
  const [editing, setEditing] = useState(false);


  const commit = (raw: string) => {
    if (raw === "" || raw === "-" || raw === "." || raw === "-.") return;
    const next = Number(raw);
    if (Number.isFinite(next) && (min === undefined || next >= min)) onChange(next);
  };

  return (
    <label className="geometry-property-row">
      <span>{label}</span>
<input
  type="number"
  value={value ?? ""}
  placeholder={value === undefined ? "Mixed" : undefined}
  min={min}
  step={step}
  onChange={(event) => {
    const raw = event.currentTarget.value;
    if (raw === "") return;

    const next = Number(raw);

    if (
      Number.isFinite(next) &&
      (min === undefined || next >= min)
    ) {
      onChange(next);
    }
  }}
/>
    </label>
  );
}

function GeometryGroupEditor({
  kind,
  objects,
}: {
  kind: SceneGeometryKind;
  objects: SceneGeometryObject[];
}) {
  const updateObject = useGeometryStore((state) => state.updateObject);
  const allVisible = objects.every((object) => object.visible);
  const color = sharedString(objects.map((object) => object.color));

  const setScalar = (key: ScalarKey, value: number) => {
    objects.forEach((object) => {
      if ((key === "a" || key === "b" || key === "extent") && value <= 0) return;
      if (kind === "circle" && key === "a") {
        updateObject(object.id, { params: { a: value, b: value } });
      } else if (kind === "sphere" && key === "a") {
        updateObject(object.id, { params: { a: value, b: value } });
      } else {
        updateObject(object.id, { params: { [key]: value } as Partial<GeometryParams> });
      }
    });
  };

  const setVector = (key: VectorKey, index: number, value: number) => {
    objects.forEach((object) => {
      const next = [...object.params[key]] as number[];
      next[index] = value;

      // A line needs a non-zero direction and a plane needs a non-zero normal.
      if ((key === "direction" || key === "plane") &&
          Math.hypot(next[0], next[1], next[2]) < 1e-8) return;

      updateObject(object.id, {
        params: { [key]: next as VectorValue } as Partial<GeometryParams>,
      });
    });
  };

  const scalarField = (key: ScalarKey, label: string, min?: number) => (
    <NumberField
      key={key}
      label={label}
      value={sharedNumber(objects.map((object) => object.params[key]))}
      min={min}
      onChange={(value) => setScalar(key, value)}
    />
  );

  const vectorField = (key: VectorKey, labels: string[], title: string) => (
    <div className="geometry-vector-editor" key={key}>
      <span className="geometry-field-title">{title}</span>
      <div className="geometry-vector-grid">
        {labels.map((label, index) => (
          <NumberField
            key={`${key}-${label}`}
            label={label}
            value={sharedNumber(objects.map((object) => object.params[key][index]))}
            onChange={(value) => setVector(key, index, value)}
          />
        ))}
      </div>
    </div>
  );

  const parameters = (() => {
    switch (kind) {
      case "circle":
        return <>{vectorField("center", ["X", "Y", "Z"], "CENTRE")}{scalarField("a", "Radius", 0.05)}</>;
      case "ellipse":
        return <>{vectorField("center", ["X", "Y", "Z"], "CENTRE")}{scalarField("a", "Semi-axis a", 0.05)}{scalarField("b", "Semi-axis b", 0.05)}{scalarField("rotation", "Rotation (degrees)")}</>;
      case "parabola":
        return <>{vectorField("center", ["X", "Y", "Z"], "VERTEX")}{scalarField("a", "Focal parameter a", 0.05)}{scalarField("extent", "Plot extent", 0.05)}{scalarField("rotation", "Rotation (degrees)")}</>;
      case "hyperbola":
        return <>{vectorField("center", ["X", "Y", "Z"], "CENTRE")}{scalarField("a", "Semi-axis a", 0.05)}{scalarField("b", "Semi-axis b", 0.05)}{scalarField("extent", "Plot extent", 0.05)}{scalarField("rotation", "Rotation (degrees)")}</>;
      case "sphere":
        return <>{vectorField("center", ["X", "Y", "Z"], "CENTRE")}{scalarField("a", "Radius", 0.05)}</>;
      case "line":
        return <>{vectorField("point", ["X", "Y", "Z"], "POINT ON LINE")}{vectorField("direction", ["i", "j", "k"], "DIRECTION VECTOR")}{scalarField("extent", "Half-length", 0.05)}</>;
      case "plane":
        return <>{vectorField("plane", ["A", "B", "C", "D"], "PLANE EQUATION: Ax + By + Cz + D = 0")}{scalarField("extent", "Plane size", 0.05)}</>;
    }
  })();

  const formula: Record<SceneGeometryKind, string> = {
    circle: "(x − h)² + (y − k)² = r²",
    ellipse: "(x − h)²/a² + (y − k)²/b² = 1",
    parabola: "(x − h)² = 4a(y − k)",
    hyperbola: "(x − h)²/a² − (y − k)²/b² = 1",
    sphere: "(x − h)² + (y − k)² + (z − l)² = r²",
    line: "r = p + t·d",
    plane: "Ax + By + Cz + D = 0",
  };

  return (
    <section className="geometry-inspector-group">
      <div className="geometry-inspector-group-heading">
        <div>
          <strong>{kindLabels[kind]}</strong>
          <small>{objects.length} selected {objects.length === 1 ? "object" : "objects"}</small>
        </div>
        <span className="geometry-kind-icon"><Shapes size={16} /></span>
      </div>

      <div className="geometry-inspector-fields">
        {parameters}
      </div>

      <div className="geometry-equation-preview">{formula[kind]}</div>

      <div className="geometry-appearance-row">
        <label>
          <span>Colour</span>
          <input
            type="color"
            aria-label={`${kindLabels[kind]} colour`}
            value={color ?? objects[0]?.color ?? "#38BDF8"}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              const nextColor = event.currentTarget.value;
              objects.forEach((object) => updateObject(object.id, { color: nextColor }));
            }}
          />
          {color === undefined && <small>Mixed</small>}
        </label>
        <button
          type="button"
          className="geometry-visibility-button"
          onClick={() => objects.forEach((object) => updateObject(object.id, { visible: !allVisible }))}
        >
          {allVisible ? <Eye size={14} /> : <EyeOff size={14} />}
          {allVisible ? "Hide all" : "Show all"}
        </button>
      </div>
      {kind === "line" && <p className="geometry-inspector-hint">Keep at least one direction component non-zero.</p>}
      {kind === "plane" && <p className="geometry-inspector-hint">The normal vector (A, B, C) cannot be zero.</p>}
    </section>
  );
}

export default function GeometryInspector() {
  const objects = useGeometryStore((state) => state.objects);
  const selectedIds = useGeometryStore((state) => state.selectedIds);
  const selectedObjects = useMemo(
    () => selectedIds.map((id) => objects.find((object) => object.id === id)).filter((object): object is SceneGeometryObject => Boolean(object)),
    [objects, selectedIds],
  );
  const groups = useMemo(() => {
    const grouped = new Map<SceneGeometryKind, SceneGeometryObject[]>();
    selectedObjects.forEach((object) => {
      grouped.set(object.kind, [...(grouped.get(object.kind) ?? []), object]);
    });
    return Array.from(grouped.entries());
  }, [selectedObjects]);

  return (
    <div className="geometry-inspector">
      <div className="inspector-section">
        <span className="sidebar-group-label">GEOMETRY SELECTION</span>
        <div className="geometry-selection-summary">
          <strong>{selectedObjects.length} selected</strong>
          <span>Ctrl / ⌘ + click objects in the explorer to add or remove them from the selection.</span>
        </div>
        <div className="geometry-selected-list">
          {selectedObjects.map((object) => (
            <div key={object.id}>
              <span className="geometry-selected-color" style={{ background: object.color }} />
              <span>{object.name}</span>
              <small>{kindLabels[object.kind]}</small>
            </div>
          ))}
        </div>
      </div>
      {groups.map(([kind, groupObjects]) => (
        <GeometryGroupEditor key={kind} kind={kind} objects={groupObjects} />
      ))}
      {selectedObjects.length === 0 && (
        <div className="inspector-section"><p className="geometry-inspector-hint">Select a geometry object in the Object Explorer to edit its parameters.</p></div>
      )}
    </div>
  );
}
