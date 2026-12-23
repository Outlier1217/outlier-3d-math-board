Outlier 3D Math Board — Geometry Inspector patch
================================================

This patch adds editable, shape-specific geometry controls to the right-side
Inspector and Ctrl/Cmd multi-selection in the Object Explorer.

Files in this bundle
--------------------
- geometry-inspector.patch: source-aware patch containing the store, page,
  inspector component and CSS changes.
- apply_geometry_inspector.py: safe patch applier. It checks all expected source
  fragments and stages all edits in memory before writing anything.

Apply it
--------
1. Open a terminal in the root of your cloned repository:
   https://github.com/Outlier1217/outlier-3d-math-board
2. Copy geometry-inspector.patch and apply_geometry_inspector.py into that root.
3. Run:
   python apply_geometry_inspector.py geometry-inspector.patch
4. Review the changes:
   git diff --check
   git diff
5. Run validation:
   pnpm lint
   pnpm build
6. Test locally before deploying.

Behaviour
---------
- A selected geometry opens a geometry-only Inspector instead of the point
  inspector.
- Circle: centre and radius (radius updates both internal circle axes).
- Ellipse: centre, semi-axes and rotation.
- Parabola: vertex, focal parameter, plot extent and rotation.
- Hyperbola: centre, semi-axes, plot extent and rotation.
- Sphere: centre and radius.
- Line: point, direction vector and half-length.
- Plane: A, B, C, D coefficients and plane size.
- Ctrl-click (Windows/Linux) or Cmd-click (macOS) toggles additional objects in
  the selection. Shift-click also toggles selection.
- Selected objects are grouped by geometry type. Editing a group property
  applies it to every selected object in that group. Mixed values display as
  “Mixed”. Different geometry types get separate editors.
- Appearance colour and visibility can be applied to every object in a group.
- Zero line directions and zero plane normals are rejected.

Important
---------
The GitHub connection available during preparation allowed repository reads
but rejected branch creation and issue creation with HTTP 403
(Resource not accessible by integration). Therefore no repository files were
pushed or deployed. The actual pnpm lint/build commands could not be run here.
The patch parser itself was syntax-checked and run successfully against a
fixture containing each expected source anchor. Please run lint/build in your
checkout before deployment.
