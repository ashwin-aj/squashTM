'use client';

import { useState } from 'react';
import { ChevronRight, ChevronDown, Folder as FolderIcon, FileText } from 'lucide-react';
import { TreeNode } from '@/types/squash';
import { cn } from '@/lib/utils';

interface SquashTreeNodeProps {
  node: TreeNode;
  level: number;
  onTestCaseSelect: (testCase: any) => void;
  selectedTestCaseId?: number;
}

export function SquashTreeNode({ 
  node, 
  level, 
  onTestCaseSelect, 
  selectedTestCaseId 
}: SquashTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const hasChildren = node.children && node.children.length > 0;
  const isTestCase = node.type === 'testcase';
  const isSelected = isTestCase && selectedTestCaseId === (node.data as any).id;

  const handleClick = () => {
    if (isTestCase) {
      onTestCaseSelect(node.data);
    } else if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleExpandClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const getIcon = () => {
    if (node.type === 'project') {
      return <div className="w-4 h-4 rounded-sm bg-red-500 flex items-center justify-center text-white text-xs font-bold">P</div>;
    }
    if (node.type === 'folder') {
      return <FolderIcon className="w-4 h-4 text-red-600" />;
    }
    return <FileText className="w-4 h-4 text-red-500" />;
  };

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-2 py-1.5 px-2 cursor-pointer rounded-md transition-all duration-200",
          "hover:bg-red-50 dark:hover:bg-red-950/30",
          isSelected && "bg-red-100 dark:bg-red-900/50 border border-red-200 dark:border-red-800",
          isTestCase && "text-red-700 dark:text-red-300"
        )}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="treeitem"
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-selected={isSelected}
      >
        {hasChildren && (
          <button
            className="flex items-center justify-center w-4 h-4 rounded hover:bg-red-100 dark:hover:bg-red-800"
            onClick={handleExpandClick}
            aria-label={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? (
              <ChevronDown className="w-3 h-3 text-red-600" />
            ) : (
              <ChevronRight className="w-3 h-3 text-red-600" />
            )}
          </button>
        )}
        
        {!hasChildren && <div className="w-4" />}
        
        {getIcon()}
        
        <span className={cn(
          "text-sm font-medium truncate",
          node.type === 'project' && "font-semibold text-red-800 dark:text-red-200",
          node.type === 'folder' && "text-gray-700 dark:text-gray-300",
          isTestCase && "text-red-600 dark:text-red-400"
        )}>
          {node.name}
        </span>
      </div>

      {hasChildren && isExpanded && (
        <div role="group">
          {node.children!.map((child) => (
            <SquashTreeNode
              key={child.id}
              node={child}
              level={level + 1}
              onTestCaseSelect={onTestCaseSelect}
              selectedTestCaseId={selectedTestCaseId}
            />
          ))}
        </div>
      )}
    </div>
  );
}