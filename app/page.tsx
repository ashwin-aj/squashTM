'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SquashTreeModal } from '@/components/squash-tree-modal';
import { useSelectedSteps } from '@/hooks/use-squash-data';
import { FolderTree, TestTube as TestTube2, Trash2 } from 'lucide-react';

export default function Home() {
  const [treeModalOpen, setTreeModalOpen] = useState(false);
  const { selectedSteps, clearSelectedSteps, loading } = useSelectedSteps();

  const groupedSteps = selectedSteps.reduce((acc, step) => {
    if (!acc[step.testCaseId]) {
      acc[step.testCaseId] = [];
    }
    acc[step.testCaseId].push(step);
    return acc;
  }, {} as Record<number, typeof selectedSteps>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-white dark:from-red-950/20 dark:to-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 rounded-full bg-red-100 dark:bg-red-900/50">
              <TestTube2 className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
              SquashTM Test Manager
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            Browse and select test cases from your SquashTM projects. 
            Pick individual test steps to build your custom test suite.
          </p>
          
          <Button 
            onClick={() => setTreeModalOpen(true)}
            size="lg"
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg"
          >
            <FolderTree className="w-5 h-5 mr-2" />
            Browse Test Cases
          </Button>
        </div>

        {/* Selected Steps Summary */}
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-red-800 dark:text-red-200 flex items-center gap-2">
                  <TestTube2 className="w-5 h-5" />
                  Selected Test Steps
                </CardTitle>
                <CardDescription>
                  {selectedSteps.length} step{selectedSteps.length !== 1 ? 's' : ''} selected from {Object.keys(groupedSteps).length} test case{Object.keys(groupedSteps).length !== 1 ? 's' : ''}
                </CardDescription>
              </div>
              {selectedSteps.length > 0 && (
                <Button
                  onClick={clearSelectedSteps}
                  disabled={loading}
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-700 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Clear All
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {selectedSteps.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <TestTube2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No test steps selected yet.</p>
                <p className="text-sm mt-1">Use the "Browse Test Cases" button to get started.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedSteps).map(([testCaseId, steps]) => (
                  <div key={testCaseId} className="border border-red-100 dark:border-red-900 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-red-700 dark:text-red-300">
                        Test Case {testCaseId}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {steps.length} step{steps.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {steps.map((step, index) => (
                        <div 
                          key={step.stepId} 
                          className="bg-red-50 dark:bg-red-950/30 rounded-md p-3"
                        >
                          <div className="flex items-start gap-3">
                            <Badge variant="secondary" className="text-xs mt-1">
                              {index + 1}
                            </Badge>
                            <div className="flex-1 text-sm">
                              <div className="font-medium text-red-700 dark:text-red-300 mb-1">
                                Action:
                              </div>
                              <p className="text-gray-700 dark:text-gray-300 mb-2">
                                {step.action}
                              </p>
                              <div className="font-medium text-red-700 dark:text-red-300 mb-1">
                                Expected Result:
                              </div>
                              <p className="text-gray-700 dark:text-gray-300">
                                {step.expectedResult}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <SquashTreeModal 
        open={treeModalOpen} 
        onOpenChange={setTreeModalOpen} 
      />
    </div>
  );
}