'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader as Loader2, CircleAlert as AlertCircle } from 'lucide-react';
import { useSquashData } from '@/hooks/use-squash-data';
import { SquashTreeNode } from './squash-tree-node';
import { TestStepsModal } from './test-steps-modal';
import { TestCase } from '@/types/squash';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SquashTreeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SquashTreeModal({ open, onOpenChange }: SquashTreeModalProps) {
  const { treeData, loading, error, refetch } = useSquashData();
  const [selectedTestCase, setSelectedTestCase] = useState<TestCase | null>(null);
  const [testStepsModalOpen, setTestStepsModalOpen] = useState(false);

  const handleTestCaseSelect = (testCase: TestCase) => {
    setSelectedTestCase(testCase);
    setTestStepsModalOpen(true);
  };

  const handleTestStepsModalClose = () => {
    setTestStepsModalOpen(false);
    setSelectedTestCase(null);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] p-0 gap-0">
          <DialogHeader className="p-6 pb-4 border-b border-red-100 dark:border-red-900">
            <DialogTitle className="text-xl font-semibold text-red-800 dark:text-red-200">
              SquashTM Test Cases
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-hidden">
            {loading && (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-red-600" />
                <span className="ml-2 text-red-600">Loading test data...</span>
              </div>
            )}

            {error && (
              <div className="p-6">
                <Alert variant="destructive" className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-red-800">
                    {error}
                  </AlertDescription>
                </Alert>
                <Button 
                  onClick={refetch} 
                  className="mt-4 bg-red-600 hover:bg-red-700 text-white"
                >
                  Retry
                </Button>
              </div>
            )}

            {!loading && !error && treeData.length === 0 && (
              <div className="flex items-center justify-center h-64 text-red-600">
                No test data available
              </div>
            )}

            {!loading && !error && treeData.length > 0 && (
              <ScrollArea className="h-[60vh]">
                <div className="p-6" role="tree">
                  {treeData.map((node) => (
                    <SquashTreeNode
                      key={node.id}
                      node={node}
                      level={0}
                      onTestCaseSelect={handleTestCaseSelect}
                      selectedTestCaseId={selectedTestCase?.id}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {selectedTestCase && (
        <TestStepsModal
          testCase={selectedTestCase}
          open={testStepsModalOpen}
          onOpenChange={setTestStepsModalOpen}
          onClose={handleTestStepsModalClose}
        />
      )}
    </>
  );
}