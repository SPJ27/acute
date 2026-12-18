import React, { useMemo, useState } from "react";


const secs = (v) => {
  const n = Number(typeof v === "object" && v !== null ? v.seconds : v);
  return Number.isFinite(n) ? n : 0;
};

export const formatDuration = (s) => {
  const total = Math.round(s);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return total > 0 ? "<1m" : "0m";
};

const relativePath = (file, project) => {
  const norm = String(file).replace(/\\/g, "/");
  if (project) {
    const marker = `/${project}/`;
    const idx = norm.indexOf(marker);
    if (idx !== -1) return norm.slice(idx + marker.length);
  }
  return norm
    .replace(/^[A-Za-z]:\//, "")
    .replace(/^\/?(Users|home)\/[^/]+\//, "")
    .replace(/^\//, "");
};

const emptyNode = (name, path, isFile) => ({
  name,
  path,
  isFile,
  seconds: 0,
  human: 0,
  ai: 0,
  heartbeats: 0,
  children: new Map(),
});

const accumulate = (node, e) => {
  node.seconds += e.seconds;
  node.human += e.human;
  node.ai += e.ai;
  node.heartbeats += e.heartbeats;
};

export const buildFileTree = (files = []) => {
  const seen = new Set();
  const merged = new Map();

  for (const f of files || []) {
    if (!f || !f.file || seen.has(f.file)) continue;
    seen.add(f.file);

    const project = f.project || "";
    const rel = relativePath(f.file, project);
    const path = project ? `${project}/${rel}` : rel;

    const entry = merged.get(path) || {
      path,
      seconds: 0,
      human: 0,
      ai: 0,
      heartbeats: 0,
    };
    entry.seconds += secs(f.time);
    entry.human += secs(f.human_coding);
    entry.ai += secs(f.ai_coding);
    entry.heartbeats += Number(f.heartbeats) || 0;
    merged.set(path, entry);
  }

  const list = [...merged.values()].sort((a, b) => b.seconds - a.seconds);

  const root = emptyNode("", "", false);
  for (const entry of list) {
    accumulate(root, entry);
    const parts = entry.path.split("/").filter(Boolean);
    let node = root;
    parts.forEach((part, i) => {
      const isFile = i === parts.length - 1;
      let child = node.children.get(part);
      if (!child) {
        child = emptyNode(part, parts.slice(0, i + 1).join("/"), isFile);
        node.children.set(part, child);
      }
      accumulate(child, entry);
      node = child;
    });
  }

  const finalize = (node, isRoot = false) => {
    node.children = [...node.children.values()]
      .map((c) => finalize(c))
      .sort((a, b) => b.seconds - a.seconds);

    while (
      !isRoot &&
      !node.isFile &&
      node.children.length === 1 &&
      !node.children[0].isFile
    ) {
      const only = node.children[0];
      node.name = `${node.name}/${only.name}`;
      node.path = only.path;
      node.children = only.children;
    }
    return node;
  };

  return { root: finalize(root, true), list };
};

const collectFolderPaths = (node, out = []) => {
  for (const c of node.children) {
    if (!c.isFile) {
      out.push(c.path);
      collectFolderPaths(c, out);
    }
  }
  return out;
};



const badge = (label, bg, fg = "#fff") => ({ label, bg, fg });

const REACT = "#149eca";

const EXT_ICONS = {
  ts: badge("TS", "#3178c6"),
  tsx: badge("TSX", REACT),
  js: badge("JS", "#f0db4f", "#323330"),
  mjs: badge("JS", "#f0db4f", "#323330"),
  cjs: badge("JS", "#f0db4f", "#323330"),
  jsx: badge("JSX", REACT),
  json: badge("{}", "#cbcb41", "#333"),
  md: badge("MD", "#519aba"),
  mdx: badge("MDX", "#519aba"),
  css: badge("#", "#42a5f5"),
  scss: badge("S", "#cd6799"),
  html: badge("<>", "#e44d26"),
  erb: badge("<%", "#cc342d"),
  rb: badge("RB", "#cc342d"),
  py: badge("PY", "#3572a5"),
  go: badge("GO", "#00add8"),
  rs: badge("RS", "#dea584", "#333"),
  java: badge("J", "#b07219"),
  c: badge("C", "#5c6bc0"),
  cpp: badge("C++", "#5c6bc0"),
  cs: badge("C#", "#68217a"),
  php: badge("PHP", "#777bb4"),
  swift: badge("SW", "#f05138"),
  kt: badge("KT", "#7f52ff"),
  vue: badge("V", "#41b883"),
  svelte: badge("S", "#ff3e00"),
  yml: badge("YML", "#cb171e"),
  yaml: badge("YML", "#cb171e"),
  toml: badge("TML", "#9c4221"),
  sh: badge("SH", "#4d5a5e"),
  sql: badge("SQL", "#e38c00"),
  svg: badge("SVG", "#ffb13b", "#333"),
  png: badge("IMG", "#26a69a"),
  jpg: badge("IMG", "#26a69a"),
  jpeg: badge("IMG", "#26a69a"),
  gif: badge("IMG", "#26a69a"),
  webp: badge("IMG", "#26a69a"),
  env: badge("ENV", "#ecd53f", "#333"),
  lock: badge("LCK", "#6d8086"),
  txt: badge("TXT", "#6d8086"),
};

const NAME_ICONS = {
  "package.json": badge("npm", "#cb3837"),
  "package-lock.json": badge("npm", "#cb3837"),
  "tsconfig.json": badge("TS", "#3178c6"),
  gemfile: badge("RB", "#cc342d"),
  "gemfile.lock": badge("RB", "#cc342d"),
  dockerfile: badge("D", "#2496ed"),
  ".gitignore": badge("GIT", "#f05032"),
  ".env": badge("ENV", "#ecd53f", "#333"),
  "readme.md": badge("i", "#42a5f5"),
};

const iconFor = (name) => {
  const lower = name.toLowerCase();
  if (NAME_ICONS[lower]) return NAME_ICONS[lower];
  if (lower.startsWith(".env")) return EXT_ICONS.env;
  const dot = lower.lastIndexOf(".");
  return dot > 0 ? EXT_ICONS[lower.slice(dot + 1)] : null;
};

const FolderIcon = ({ open }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    aria-hidden="true"
    className="shrink-0"
  >
    {open ? (
      <>
        <path
          d="M1.5 4a1 1 0 0 1 1-1h3.4l1.2 1.4h5.9a1 1 0 0 1 1 1v1H4.2a1 1 0 0 0-.95.68L1.5 11.5z"
          fill="#c09553"
        />
        <path
          d="M4.1 6.6h10.4a.6.6 0 0 1 .58.77l-1.3 4.7a1 1 0 0 1-.96.73H2.4z"
          fill="#dcb67a"
        />
      </>
    ) : (
      <path
        d="M1.5 4a1 1 0 0 1 1-1h3.4l1.2 1.4h6.4a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"
        fill="#dcb67a"
      />
    )}
  </svg>
);

const FileIcon = ({ name }) => {
  const icon = iconFor(name);

  if (!icon) {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
        style={{ stroke: "var(--hc-muted)" }}
      >
        <path
          d="M4 1.75h5l3.25 3.25v8.5a.75.75 0 0 1-.75.75H4a.75.75 0 0 1-.75-.75v-11A.75.75 0 0 1 4 1.75z"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M9 1.75V5h3.25" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  }

  const len = icon.label.length;
  const fontSize = len === 1 ? 9 : len === 2 ? 7.5 : len === 3 ? 6 : 5;

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="1" y="2" width="14" height="12" rx="2.5" fill={icon.bg} />
      <text
        x="8"
        y="8"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fill={icon.fg}
      >
        {icon.label}
      </text>
    </svg>
  );
};

const NodeIcon = ({ node, isOpen }) =>
  node.isFile ? <FileIcon name={node.name} /> : <FolderIcon open={!!isOpen} />;

const Chevron = ({ open }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={
      "shrink-0 text-(--hc-muted) transition-transform duration-(--hc-duration-base) motion-reduce:transition-none " +
      (open ? "rotate-90" : "")
    }
  >
    <path d="M6 3l5 5-5 5" />
  </svg>
);

const ShareBar = ({ node, total }) => {
  const share = total ? (node.seconds / total) * 100 : 0;
  const split = node.human + node.ai;
  const humanPct = split ? (node.human / split) * 100 : 100;

  return (
    <div className="hidden h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-(--hc-surface-hover) sm:block">
      {share > 0 && (
        <div
          className="flex h-full"
          style={{ width: `${Math.max(share, 2)}%` }}
        >
          <div
            className="h-full bg-(--hc-blue)"
            style={{ width: `${humanPct}%` }}
          />
          <div
            className="h-full bg-(--hc-red)"
            style={{ width: `${100 - humanPct}%` }}
          />
        </div>
      )}
    </div>
  );
};

const Row = ({ node, depth = 0, total, isOpen, onToggle, fullPath }) => {
  const isFolder = !node.isFile;
  const Wrapper = isFolder ? "button" : "div";
  const wrapperProps = isFolder
    ? { type: "button", onClick: onToggle, "aria-expanded": isOpen }
    : {};

  const pct = total ? (node.seconds / total) * 100 : 0;
  const pctLabel = pct > 0 && pct < 1 ? "<1%" : `${Math.round(pct)}%`;

  const title =
    `${node.path}\n` +
    `${formatDuration(node.human)} human · ${formatDuration(node.ai)} AI · ` +
    `${node.heartbeats} heartbeats`;

  const slash = node.path.lastIndexOf("/");
  const dir = slash === -1 ? "" : node.path.slice(0, slash + 1);

  return (
    <Wrapper
      {...wrapperProps}
      title={title}
      className={
        "flex w-full items-center gap-3 rounded-md border-0 bg-transparent py-1 pr-3 text-left text-xs text-(--hc-foreground) " +
        "hover:bg-(--hc-surface-hover) " +
        (isFolder ? "cursor-pointer" : "")
      }
      style={{ paddingLeft: 8 + depth * 16 }}
    >
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        {isFolder ? <Chevron open={isOpen} /> : <span className="w-3.5 shrink-0" />}
        <NodeIcon node={node} isOpen={isOpen} />
        {fullPath ? (
          <span className="truncate">
            <span className="text-(--hc-muted)">{dir}</span>
            {node.name}
          </span>
        ) : (
          <span className={"truncate " + (isFolder ? "font-medium" : "")}>
            {node.name}
            {isFolder ? "/" : ""}
          </span>
        )}
      </span>

      <ShareBar node={node} total={total} />

      <span className="w-10 shrink-0 text-right text-xs tabular-nums text-(--hc-muted)">
        {pctLabel}
      </span>
      <span className="w-16 shrink-0 text-right tabular-nums">
        {formatDuration(node.seconds)}
      </span>
    </Wrapper>
  );
};

const TreeNodes = ({ nodes, depth, total, open, onToggle }) =>
  nodes.map((node) => {
    const isOpen = open.has(node.path);
    return (
      <React.Fragment key={node.path}>
        <Row
          node={node}
          depth={depth}
          total={total}
          isOpen={isOpen}
          onToggle={() => onToggle(node.path)}
        />
        {!node.isFile && isOpen && (
          <TreeNodes
            nodes={node.children}
            depth={depth + 1}
            total={total}
            open={open}
            onToggle={onToggle}
          />
        )}
      </React.Fragment>
    );
  });

const linkButton =
  "cursor-pointer border-0 bg-transparent p-0 text-xs text-(--hc-muted) hover:text-(--hc-foreground)";

const FileTimeTree = ({ files }) => {
  const { root, list } = useMemo(() => buildFileTree(files), [files]);
  const [view, setView] = useState("tree");
  const [open, setOpen] = useState(
    () => new Set(root.children.filter((c) => !c.isFile).map((c) => c.path)),
  );

  if (!list.length) return null;

  const total = root.seconds;

  const toggle = (path) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });

  const tab = (name, label) => (
    <button
      type="button"
      onClick={() => setView(name)}
      aria-pressed={view === name}
      className={
        "cursor-pointer rounded border-0 px-2.5 py-1 text-xs " +
        (view === name
          ? "bg-(--hc-surface-hover) text-(--hc-foreground)"
          : "bg-transparent text-(--hc-muted) hover:text-(--hc-foreground)")
      }
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-lg font-medium leading-none">
          Files ({list.length}) · {formatDuration(total)}
        </span>

        <div className="flex items-center text-xs gap-2 tracking-tighter">
          {view === "tree" && (
            <>
              <button
                type="button"
                className={linkButton}
                onClick={() => setOpen(new Set(collectFolderPaths(root)))}
              >
                Expand all
              </button>
              <button
                type="button"
                className={linkButton}
                onClick={() => setOpen(new Set())}
              >
                Collapse all
              </button>
            </>
          )}
          <div className="flex rounded-md border border-(--hc-border) p-0.5">
            {tab("tree", "Tree")}
            {tab("list", "List")}
          </div>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto text-xs rounded-lg border border-(--hc-border) p-1">
        {view === "tree" ? (
          <TreeNodes
            nodes={root.children}
            depth={0}
            total={total}
            open={open}
            onToggle={toggle}
          />
        ) : (
          list.map((entry) => (
            <Row
              key={entry.path}
              node={{
                ...entry,
                isFile: true,
                name: entry.path.slice(entry.path.lastIndexOf("/") + 1),
              }}
              total={total}
              fullPath
            />
          ))
        )}
      </div>

      <div className="flex gap-4 text-xs text-(--hc-muted)">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-(--hc-blue)" />
          Human
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-(--hc-red)" />
          AI
        </span>
      </div>
    </div>
  );
};

export default FileTimeTree;