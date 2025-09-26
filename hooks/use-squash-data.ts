'use client';

import { useCallback, useEffect, useState } from 'react';
import { Project, Folder, TestCase, TestStep, TreeNode, SelectedStep } from '@/types/squash';

export function useSquashData() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [projectsRes, foldersRes, testCasesRes] = await Promise.all([
        fetch('/api/squash/projects?page=0&size=10'),
        fetch('/api/squash/folders?page=1&size=50'),
        fetch('/api/squash/test-cases?page=1&size=50')
      ]);

      if (!projectsRes.ok || !foldersRes.ok || !testCasesRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const [projectsData, foldersData, testCasesData] = await Promise.all([
        projectsRes.json(),
        foldersRes.json(),
        testCasesRes.json()
      ]);

      setProjects(projectsData._embedded?.projects || []);
      setFolders(foldersData._embedded?.folders || []);
      setTestCases(testCasesData._embedded?.testCases || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const buildTreeData = useCallback((): TreeNode[] => {
    if (projects.length === 0) return [];
    
    const projectNodes: TreeNode[] = projects.map(project => ({
      id: `project-${project.id}`,
      name: project.name,
      type: 'project',
      data: project,
      children: []
    }));

    // Build folder hierarchy
    const folderMap = new Map<number, Folder>();
    folders.forEach(folder => {
      folderMap.set(folder.id, { ...folder, children: [] });
    });

    // Organize folders by parent
    const rootFolders: Folder[] = [];
    folders.forEach(folder => {
      const folderWithChildren = folderMap.get(folder.id)!;
      if (folder.parent) {
        const parent = folderMap.get(folder.parent);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(folderWithChildren);
        }
      } else {
        rootFolders.push(folderWithChildren);
      }
    });

    // Convert folders to tree nodes
    const convertFolderToTreeNode = (folder: Folder): TreeNode => {
      const folderTestCases = testCases.filter(tc => tc.folderId === folder.id);
      const children: TreeNode[] = [];

      if (folder.children) {
        children.push(...folder.children.map(convertFolderToTreeNode));
      }

      children.push(
        ...folderTestCases.map(testCase => ({
          id: `testcase-${testCase.id}`,
          name: testCase.name,
          type: 'testcase' as const,
          data: testCase
        }))
      );

      return {
        id: `folder-${folder.id}`,
        name: folder.name,
        type: 'folder',
        data: folder,
        children: children.length > 0 ? children : undefined
      };
    };

    // Add folders and test cases to projects
    projectNodes.forEach(projectNode => {
      const projectId = (projectNode.data as Project).id;
      
      // For demo purposes, distribute folders across projects
      const projectIndex = projects.findIndex(p => p.id === projectId);
      const foldersPerProject = Math.ceil(rootFolders.length / projects.length);
      const startIndex = projectIndex * foldersPerProject;
      const endIndex = Math.min(startIndex + foldersPerProject, rootFolders.length);
      const projectFolders = rootFolders.slice(startIndex, endIndex);
      
      // Get test cases that don't belong to any folder for this project
      const orphanTestCases = testCases.filter(tc => !tc.folderId);
      const testCasesPerProject = Math.ceil(orphanTestCases.length / projects.length);
      const tcStartIndex = projectIndex * testCasesPerProject;
      const tcEndIndex = Math.min(tcStartIndex + testCasesPerProject, orphanTestCases.length);
      const projectTestCases = orphanTestCases.slice(tcStartIndex, tcEndIndex);
      
      const children: TreeNode[] = [];
      
      // Add folders
      children.push(...projectFolders.map(convertFolderToTreeNode));
      
      // Add test cases that don't belong to any folder
      children.push(...projectTestCases.map(testCase => ({
        id: `testcase-${testCase.id}`,
        name: testCase.name,
        type: 'testcase' as const,
        data: testCase
      })));
      
      projectNode.children = children.length > 0 ? children : undefined;
    });

    return projectNodes;
  }, [projects, folders, testCases]);

  return {
    projects,
    folders,
    testCases,
    treeData: buildTreeData(),
    loading,
    error,
    refetch: fetchData
  };
}

export function useTestSteps(testCaseId: number | null) {
  const [steps, setSteps] = useState<TestStep[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!testCaseId) {
      setSteps([]);
      return;
    }

    const fetchSteps = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/api/squash/test-steps/${testCaseId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch test steps');
        }
        
        const data = await response.json();
        setSteps(data._embedded?.testSteps || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setSteps([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSteps();
  }, [testCaseId]);

  return { steps, loading, error };
}

export function useSelectedSteps() {
  const [selectedSteps, setSelectedSteps] = useState<SelectedStep[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSelectedSteps = useCallback(async () => {
    try {
      const response = await fetch('/api/selected-steps');
      if (response.ok) {
        const data = await response.json();
        setSelectedSteps(data.steps || []);
      }
    } catch (error) {
      console.error('Failed to fetch selected steps:', error);
    }
  }, []);

  const saveSelectedSteps = useCallback(async (steps: SelectedStep[]) => {
    setLoading(true);
    try {
      const response = await fetch('/api/selected-steps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ steps })
      });
      
      if (response.ok) {
        setSelectedSteps(steps);
      }
    } catch (error) {
      console.error('Failed to save selected steps:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSelectedSteps = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/selected-steps', { method: 'DELETE' });
      if (response.ok) {
        setSelectedSteps([]);
      }
    } catch (error) {
      console.error('Failed to clear selected steps:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSelectedSteps();
  }, [fetchSelectedSteps]);

  return {
    selectedSteps,
    saveSelectedSteps,
    clearSelectedSteps,
    loading
  };
}