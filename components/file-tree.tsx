"use client";

import { useState, useMemo } from "react";
import type { ParsedFile } from "@/lib/parse-files";

interface TreeNode {
  name: string;
  path: string;
  isFolder: boolean;
  children: TreeNode[];
}

function buildTree(files: ParsedFile[]): TreeNode[] {
  const root: TreeNode[] = [];

  for (const file of files) {
    const parts = file.path.split("/");
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const name = parts[i];
      const isFolder = i < parts.length - 1;
      const path = parts.slice(0, i + 1).join("/");
      let node = current.find((n) => n.name === name && n.isFolder === isFolder);

      if (!node) {
        node = { name, path, isFolder, children: [] };
        current.push(node);
      }

      current = node.children;
    }
  }

  sortTree(root);
  return root;
}

function sortTree(nodes: TreeNode[]) {
  nodes.sort((a, b) => {
    if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  for (const node of nodes) {
    if (node.isFolder) sortTree(node.children);
  }
}

function getExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot) : "";
}

interface FileTreeProps {
  files: ParsedFile[];
  selectedPath: string | null;
  onSelect: (path: string) => void;
}

export function FileTree({ files, selectedPath, onSelect }: FileTreeProps) {
  const tree = useMemo(() => buildTree(files), [files]);

  return (
    <div className="py-2 text-sm font-mono overflow-y-auto h-full">
      {tree.map((node) => (
        <TreeItem
          key={node.path}
          node={node}
          depth={0}
          selectedPath={selectedPath}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

function TreeItem({
  node,
  depth,
  selectedPath,
  onSelect,
}: {
  node: TreeNode;
  depth: number;
  selectedPath: string | null;
  onSelect: (path: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const isActive = node.path === selectedPath;
  const ext = getExtension(node.name);
  const nameWithoutExt = ext ? node.name.slice(0, -ext.length) : node.name;

  if (node.isFolder) {
    return (
      <div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left px-3 py-1 hover:bg-gray-50 flex items-center gap-1 transition-colors"
          style={{ paddingLeft: `${depth * 16 + 12}px` }}
        >
          <span className="text-gray-400 text-xs w-4 flex-shrink-0">
            {expanded ? "▾" : "▸"}
          </span>
          <span className="text-gray-700">{node.name}/</span>
        </button>
        {expanded &&
          node.children.map((child) => (
            <TreeItem
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
            />
          ))}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node.path)}
      className={`w-full text-left px-3 py-1 transition-colors flex items-center ${
        isActive ? "bg-gray-50 text-black" : "text-gray-700 hover:bg-gray-50"
      }`}
      style={{ paddingLeft: `${depth * 16 + 28}px` }}
    >
      <span>{nameWithoutExt}</span>
      {ext && <span className="text-gray-400">{ext}</span>}
    </button>
  );
}
