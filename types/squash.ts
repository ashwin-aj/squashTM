export interface Project {
  id: number;
  name: string;
  description?: string;
}

export interface Folder {
  id: number;
  name: string;
  parent?: number;
  children?: Folder[];
  testCases?: TestCase[];
}

export interface TestCase {
  id: number;
  name: string;
  reference?: string;
  script?: string;
  charter?: string;
  sessionDuration?: number;
  folderId?: number | null;
}

export interface TestStep {
  id: number;
  action: string;
  expectedResult: string;
  index: number;
  testCaseId: number;
}

export interface TreeNode {
  id: string;
  name: string;
  type: 'project' | 'folder' | 'testcase';
  children?: TreeNode[];
  data: Project | Folder | TestCase;
}

export interface SelectedStep {
  stepId: number;
  testCaseId: number;
  action: string;
  expectedResult: string;
}