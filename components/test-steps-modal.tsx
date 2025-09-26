'use client';

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Loader as Loader2, Plus, CircleCheck as CheckCircle2, CircleAlert as AlertCircle } from 'lucide-react';
import { useTestSteps, useSelectedSteps } from '@/hooks/use-squash-data';
import { TestCase, SelectedStep } from '@/types/squash';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

interface TestStepsModalProps {
  testCase: TestCase;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
}

export function TestStepsModal({ testCase, open, onOpenChange, onClose }: TestStepsModalProps) {
  const { steps, loading, error } = useTestSteps(testCase.id);
  const { selectedSteps, saveSelectedSteps, loading: savingSteps } = useSelectedSteps();
  const [localSelectedStepIds, setLocalSelectedStepIds] = useState<Set<number>>(new Set());
  const [showSuccess, setShowSuccess] = useState(false);

  // Initialize local selection state
  useEffect(() => {
    const preSelectedIds = new Set(
      selectedSteps
        .filter(step => step.testCaseId === testCase.id)
        .map(step => step.stepId)
    );
    setLocalSelectedStepIds(preSelectedIds);
  }, [selectedSteps, testCase.id]);

  const handleStepToggle = (stepId: number, checked: boolean) => {
    const newSet = new Set(localSelectedStepIds);
    if (checked) {
      newSet.add(stepId);
    } else {
      newSet.delete(stepId);
    }
    setLocalSelectedStepIds(newSet);
  };

  const handleAddSteps = async () => {
    const stepsToAdd: SelectedStep[] = steps
      .filter(step => localSelectedStepIds.has(step.id))
      .map(step => ({
        stepId: step.id,
        testCaseId: testCase.id,
        action: step.action,
        expectedResult: step.expectedResult
      }));

    // Remove existing steps for this test case and add new ones
    const otherSteps = selectedSteps.filter(step => step.testCaseId !== testCase.id);
    const allSteps = [...otherSteps, ...stepsToAdd];

    await saveSelectedSteps(allSteps);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const selectedCount = localSelectedStepIds.size;

  const stepElements = useMemo(() => {
    return steps.map((step, index) => {
      const isSelected = localSelectedStepIds.has(step.id);
      return (
        <div
          key={step.id}
          className={cn(
            "border rounded-lg p-4 transition-all duration-200",
            isSelected 
              ? "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30" 
              : "border-gray-200 dark:border-gray-700 hover:border-red-300 dark:hover:border-red-700"
          )}
        >
          <div className="flex items-start gap-3">
            <Checkbox
              id={`step-${step.id}`}
              checked={isSelected}
              onCheckedChange={(checked) => handleStepToggle(step.id, checked === true)}
              className="mt-1 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="text-xs">
                  Step {index + 1}
                </Badge>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-red-700 dark:text-red-300">
                    Action:
                  </label>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                    {step.action || 'No action specified'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-red-700 dark:text-red-300">
                    Expected Result:
                  </label>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                    {step.expectedResult || 'No expected result specified'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    });
  }, [steps, localSelectedStepIds]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] p-0 gap-0">
        <DialogHeader className="p-6 pb-4 border-b border-red-100 dark:border-red-900">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-lg font-semibold text-red-800 dark:text-red-200">
                Test Steps
              </DialogTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {testCase.name}
                {testCase.reference && (
                  <Badge variant="outline" className="ml-2 text-xs">
                    {testCase.reference}
                  </Badge>
                )}
              </p>
            </div>
            {selectedCount > 0 && (
              <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                {selectedCount} selected
              </Badge>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {loading && (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-6 h-6 animate-spin text-red-600" />
              <span className="ml-2 text-red-600">Loading test steps...</span>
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
            </div>
          )}

          {!loading && !error && steps.length === 0 && (
            <div className="flex items-center justify-center h-64 text-red-600">
              No test steps available for this test case
            </div>
          )}

          {!loading && !error && steps.length > 0 && (
            <ScrollArea className="h-[50vh]">
              <div className="p-6 space-y-4">
                {stepElements}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="p-6 border-t border-red-100 dark:border-red-900 flex items-center justify-between">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {steps.length} step{steps.length !== 1 ? 's' : ''} available
          </div>
          <div className="flex items-center gap-3">
            {showSuccess && (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm">Steps added successfully!</span>
              </div>
            )}
            <Button
              onClick={handleAddSteps}
              disabled={selectedCount === 0 || savingSteps}
              className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
            >
              {savingSteps ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add {selectedCount} Step{selectedCount !== 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}