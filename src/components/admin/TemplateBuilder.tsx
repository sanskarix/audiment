'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, doc, addDoc, getDocs, writeBatch, serverTimestamp, getDoc } from 'firebase/firestore';
import { Button } from '@/components/app-ui/button';
import { Badge } from '@/components/app-ui/badge';
import { Input } from '@/components/app-ui/input';
import { Label } from '@/components/app-ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/app-ui/select';
import { Switch } from '@/components/app-ui/switch';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/app-ui/accordion';
import { Card } from '@/components/app-ui/card';
import { cn } from '@/lib/utils';
import { Plus, ArrowUp, ArrowDown, Trash2, ArrowLeft, Save, AlertCircle, Camera, FileText, HelpCircle, Clock } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/app-ui/tooltip';
import { Skeleton } from "@/components/app-ui/skeleton";
import { Textarea } from '@/components/app-ui/textarea';
import { useRouter } from 'next/navigation';
import { useAuthSync } from '@/components/AuthProvider';

import { DEPARTMENT_OPTIONS } from '@/lib/departments';

const CATEGORY_OPTIONS = DEPARTMENT_OPTIONS;

type QuestionType = 'yes_no' | 'rating';
type SeverityType = 'low' | 'medium' | 'critical';

interface QuestionDraft {
  id?: string;
  questionText: string;
  questionType: QuestionType;
  severity: SeverityType;
  requiresPhoto: boolean;
  criticalDeadlineHours?: number;
  order: number;
}

interface TemplateBuilderProps {
  templateId?: string;
}

export default function TemplateBuilder({ templateId }: TemplateBuilderProps) {
  // orgId and uid come from Firebase ID token claims via AuthProvider –
  // these are always authoritative and do not depend on the session cookie.
  const { isSynced, uid, orgId } = useAuthSync();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!templateId);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('hygiene');
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [expandedQuestion, setExpandedQuestion] = useState<string | undefined>();

  useEffect(() => {
    if (!isSynced || !templateId || !orgId) return;

    const loadTemplate = async () => {
      setFetching(true);
      try {
        const tDoc = await getDoc(doc(db, 'auditTemplates', templateId));
        if (tDoc.exists()) {
          const data = tDoc.data();
          setTitle(data.title || '');
          setCategory(data.category ? String(data.category).toLowerCase().trim() : 'hygiene');

          const qsQuery = query(collection(db, `auditTemplates/${templateId}/questions`));
          const snapshot = await getDocs(qsQuery);
          const fetchedQs: QuestionDraft[] = [];
          snapshot.forEach(d => {
            const qData = d.data();
            fetchedQs.push({
              id: d.id,
              questionText: qData.questionText,
              questionType: qData.questionType,
              severity: qData.severity,
              requiresPhoto: qData.requiresPhoto,
              criticalDeadlineHours: typeof qData.criticalDeadlineHours === 'number' ? qData.criticalDeadlineHours : 48,
              order: qData.order,
            });
          });
          fetchedQs.sort((a, b) => a.order - b.order);
          setQuestions(fetchedQs);
        }
      } catch (e) {
        console.error('Error loading template:', e);
        setError('Failed to load template');
      } finally {
        setFetching(false);
      }
    };

    loadTemplate();
  }, [templateId, orgId, isSynced]);

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === questions.length - 1) return;

    const newQ = [...questions];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = newQ[index];
    newQ[index] = newQ[targetIdx];
    newQ[targetIdx] = temp;

    const ordered = newQ.map((q, i) => ({ ...q, order: i + 1 }));
    setQuestions(ordered);
    scrollToQuestion(targetIdx + 1);
  };

  const scrollToQuestion = (order: number) => {
    setTimeout(() => {
      const element = document.getElementById(`question-${order}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const addEmptyQuestion = () => {
    const nextOrder = questions.length + 1;
    setQuestions([
      ...questions,
      { questionText: '', questionType: 'yes_no', severity: 'low', requiresPhoto: false, order: nextOrder }
    ]);
    setExpandedQuestion(nextOrder.toString());
    scrollToQuestion(nextOrder);
  };

  const removeQuestion = (index: number) => {
    const newQ = questions.filter((_, i) => i !== index).map((q, i) => ({ ...q, order: i + 1 }));
    setQuestions(newQ);
  };

  const updateQuestion = (index: number, field: keyof QuestionDraft, value: any) => {
    const newQ = [...questions];
    newQ[index] = { ...newQ[index], [field]: value };
    setQuestions(newQ);
  };

  const saveTemplate = async () => {
    if (!title.trim() || questions.length === 0 || !orgId) {
      setError('Title and at least 1 question required.');
      return;
    }
    const emptyQ = questions.find(q => !q.questionText.trim());
    if (emptyQ) {
      setError('All questions must have text.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const batch = writeBatch(db);
      let tRef;

      if (templateId) {
        tRef = doc(db, 'auditTemplates', templateId);
        batch.update(tRef, { title, category });

        const qsQuery = query(collection(db, `auditTemplates/${templateId}/questions`));
        const snapshot = await getDocs(qsQuery);
        snapshot.forEach(d => {
          batch.delete(doc(db, `auditTemplates/${templateId}/questions`, d.id));
        });
      } else {
        tRef = doc(collection(db, 'auditTemplates'));
        batch.set(tRef, {
          organizationId: orgId,
          title,
          category,
          isActive: true,
          createdBy: uid,
          createdAt: serverTimestamp(),
        });
      }

      questions.forEach(q => {
        const qRef = doc(collection(db, `auditTemplates/${tRef.id}/questions`));
        batch.set(qRef, {
          questionText: q.questionText,
          questionType: q.questionType,
          maxScore: q.questionType === 'yes_no' ? 1 : 10,
          severity: q.severity,
          requiresPhoto: q.requiresPhoto,
          ...(q.severity === 'critical'
            ? { criticalDeadlineHours: Number(q.criticalDeadlineHours) > 0 ? Number(q.criticalDeadlineHours) : 48 }
            : {}),
          order: q.order,
        });
      });

      await batch.commit();
      router.push('/dashboard/admin/templates');
    } catch (e: any) {
      setError(e.message || 'Failed to save template');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-screen flex-col bg-muted/20">
        <div className="h-20 bg-background border-b border-border/50 flex items-center px-6">
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="flex-1 p-6 md:p-20">
          <div className="max-w-3xl mx-auto space-y-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-64 w-full rounded-xl" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">

      {/* ── Header Row ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => router.back()}
            className="h-8 w-8 shrink-0 flex items-center justify-center rounded-[8px] border border-border bg-background text-muted-foreground hover:text-heading hover:bg-muted/40 transition-colors cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <div className="min-w-0">
            <h1 className="page-heading truncate">
              {templateId ? (title || 'Edit Template') : (title || 'New Template')}
            </h1>
            <p className="body-text">Configure checklist details and inspection questions.</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {error && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-destructive/5 border border-destructive/20 rounded-[8px] text-destructive text-[12px]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="h-9 px-3.5 font-medium text-[13px] border-border text-muted-foreground hover:text-heading"
          >
            Discard
          </Button>
          <Button
            onClick={saveTemplate}
            disabled={loading}
            className="h-9 px-4 font-medium text-[13px] gap-2"
          >
            {loading
              ? <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              : <Save className="h-3.5 w-3.5" />
            }
            {loading ? 'Saving…' : 'Save Template'}
          </Button>
        </div>
      </div>

      {/* ── Mobile error ── */}
      {error && (
        <div className="md:hidden bg-destructive/10 border border-destructive/50 text-destructive p-3 rounded-md text-sm font-normal animate-in fade-in slide-in-from-top-1">
          {error}
        </div>
      )}

      {/* ── Main Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ── Left Column: Config ── */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="standard-card">
            <div className="p-5 border-b border-border/50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="h-4 w-4 text-primary" />
              </div>
              <h3 className="section-heading">General Settings</h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="title" className="field-label">Template Title</Label>
                <Textarea
                  id="title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Kitchen Hygiene Audit"
                  rows={2}
                  className="text-body min-h-[52px] resize-none text-[13px] leading-snug"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="category" className="field-label">Category</Label>
                <Select value={category || 'hygiene'} onValueChange={setCategory}>
                  <SelectTrigger id="category" className="w-full text-body bg-background border-border/50">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value} className="text-body">
                        {opt.label}
                      </SelectItem>
                    ))}
                    {category && !CATEGORY_OPTIONS.some(opt => opt.value === category) && (
                      <SelectItem value={category} className="text-body">
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Tips card */}
          <Card className="standard-card">
            <div className="p-5 border-b border-border/50">
              <h3 className="section-heading">Best Practices</h3>
            </div>
            <div className="p-5">
              <ul className="space-y-3">
                {[
                  'Define critical failure points first.',
                  'Require photo proof for high-risk checks.',
                  'Keep questions short and actionable.',
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-primary font-medium text-sm tabular-nums shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="body-text">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>

        {/* ── Right Column: Questions ── */}
        <div className="lg:col-span-8 space-y-4 pb-32">
          <div className="flex items-center justify-between px-1">
            <div className="flex flex-col gap-1">
              <h3 className="section-heading flex items-center gap-2">
                Questions
                <span className="status-badge-xs badge-muted">
                  {questions.length}
                </span>
              </h3>
              <p className="body-text">Add the checks that auditors will complete.</p>
            </div>
            <Button
              size="default"
              onClick={addEmptyQuestion}
              className="shadow-lg shadow-primary/20 font-medium h-11 px-5 text-[14px] gap-2 active:scale-95 transition-all"
            >
              <Plus className="h-4 w-4" />
              Add Question
            </Button>
          </div>

          {/* Empty state */}
          {questions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon mb-4">
                <FileText className="h-8 w-8 opacity-40 text-muted-text" />
              </div>
              <p className="empty-state-title mb-1">No questions yet</p>
              <p className="empty-state-body mb-6">
                Create your custom checklist questions from scratch.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="default"
                  onClick={addEmptyQuestion}
                  className="h-11 px-5 gap-2 shadow-md shadow-primary/20 text-[13px]"
                >
                  <Plus className="h-4 w-4" />
                  Add Question
                </Button>
              </div>
            </div>
          ) : (
            <Accordion
              type="single"
              collapsible
              className="w-full space-y-3"
              value={expandedQuestion}
              onValueChange={setExpandedQuestion}
            >
              {questions.map((q, idx) => (
                <AccordionItem
                  id={`question-${q.order}`}
                  value={q.order.toString()}
                  key={q.order}
                  className="standard-card rounded-xl overflow-hidden group border border-border/50 data-[state=open]:border-primary/20"
                >
                  {/* ── Question Header (trigger) ── */}
                  <AccordionTrigger className="hover:no-underline px-5 py-3.5 data-[state=open]:bg-muted/15 transition-colors">
                    <div className="flex items-center gap-3.5 text-left flex-1 min-w-0">
                      {/* Order number */}
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-muted/40 font-semibold text-[13px] tabular-nums text-heading border border-border/60 group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20 transition-all">
                        {q.order}
                      </div>
                      {/* Question text */}
                      <div className="flex-1 min-w-0 pr-3">
                        <p className="text-[14px] font-medium text-heading line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                          {q.questionText || 'New question...'}
                        </p>
                      </div>
                      {/* Badges */}
                      <div className="flex items-center gap-2 shrink-0 ml-auto mr-1">
                        {q.requiresPhoto && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-muted/40 text-muted-foreground border border-border/50">
                            <Camera className="h-3 w-3" />
                            Photo
                          </span>
                        )}
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border',
                            q.severity === 'critical'
                              ? 'bg-destructive/10 text-destructive border-destructive/20'
                              : q.severity === 'medium'
                                ? 'bg-warning/10 text-warning border-warning/20'
                                : 'bg-muted/40 text-muted-foreground border-border/50'
                          )}
                        >
                          {q.severity.charAt(0).toUpperCase() + q.severity.slice(1)}
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>

                  {/* ── Question Body ── */}
                  <AccordionContent className="px-5 py-5 border-t border-border/50 bg-muted/10">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">

                      {/* Question text */}
                      <div className="md:col-span-12 flex flex-col gap-2">
                        <Label className="field-label">Question</Label>
                        <Textarea
                          value={q.questionText}
                          onChange={e => updateQuestion(idx, 'questionText', e.target.value)}
                          placeholder="What needs to be checked?"
                          rows={2}
                          className="text-body min-h-[64px] resize-y text-[13px] leading-relaxed"
                        />
                      </div>

                      {/* Response type */}
                      <div className="md:col-span-4 flex flex-col gap-2">
                        <Label className="field-label">Response Type</Label>
                        <Select value={q.questionType} onValueChange={val => updateQuestion(idx, 'questionType', val)}>
                          <SelectTrigger className="w-full text-body bg-background border-border/50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes_no" className="text-body">Yes / No</SelectItem>
                            <SelectItem value="rating" className="text-body">Rating (1–10)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Severity */}
                      <div className="md:col-span-4 flex flex-col gap-2">
                        <Label className="field-label">Severity</Label>
                        <Select
                          value={q.severity}
                          onValueChange={val => {
                            const newQ = [...questions];
                            newQ[idx] = {
                              ...newQ[idx],
                              severity: val as SeverityType,
                              criticalDeadlineHours:
                                val === 'critical'
                                  ? (newQ[idx].criticalDeadlineHours || 48)
                                  : newQ[idx].criticalDeadlineHours,
                            };
                            setQuestions(newQ);
                          }}
                        >
                          <SelectTrigger className="w-full text-body bg-background border-border/50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low" className="text-body">Low</SelectItem>
                            <SelectItem value="medium" className="text-body">Medium</SelectItem>
                            <SelectItem value="critical" className="text-body text-destructive">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Photo toggle */}
                      <div className="md:col-span-4 flex flex-col gap-2">
                        <Label className="field-label invisible md:visible">Photo Proof</Label>
                        <div className="flex items-center justify-between w-full h-10 px-3.5 rounded-md border border-border/50 bg-background">
                          <Label
                            className="text-body font-normal text-[13px] cursor-pointer"
                            htmlFor={`photo-${idx}`}
                          >
                            Require Photo
                          </Label>
                          <Switch
                            id={`photo-${idx}`}
                            checked={q.requiresPhoto}
                            onCheckedChange={val => updateQuestion(idx, 'requiresPhoto', val)}
                          />
                        </div>
                      </div>

                      {/* Task Deadline on Critical Failure */}
                      {q.severity === 'critical' && (
                        <div className="md:col-span-6 flex flex-col gap-2">
                          <div className="flex items-center gap-1.5">
                            <Label className="field-label" htmlFor={`deadline-${idx}`}>
                              Task Deadline on Failure
                            </Label>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  aria-label="What does task deadline on failure mean?"
                                  className="inline-flex items-center text-muted-text hover:text-foreground transition-colors"
                                >
                                  <HelpCircle className="h-3.5 w-3.5" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-[260px] text-xs leading-relaxed">
                                If an auditor fails this critical question, a corrective action task is automatically created with a due date set this many hours after the audit is submitted.
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Select
                            value={String(q.criticalDeadlineHours || 48)}
                            onValueChange={val => updateQuestion(idx, 'criticalDeadlineHours', Number(val))}
                          >
                            <SelectTrigger id={`deadline-${idx}`} className="w-full text-body bg-background border-border/50">
                              <div className="flex items-center gap-2">
                                <Clock className="h-3.5 w-3.5 text-muted-text shrink-0" />
                                <SelectValue />
                              </div>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="6" className="text-body">6 hours</SelectItem>
                              <SelectItem value="12" className="text-body">12 hours</SelectItem>
                              <SelectItem value="24" className="text-body">24 hours</SelectItem>
                              <SelectItem value="48" className="text-body">48 hours (default)</SelectItem>
                              <SelectItem value="72" className="text-body">72 hours (3 days)</SelectItem>
                              <SelectItem value="168" className="text-body">168 hours (7 days)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Row actions */}
                      <div className="md:col-span-12 pt-3 flex justify-between items-center border-t border-border/50">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="icon-sm"
                            disabled={idx === 0}
                            onClick={() => moveQuestion(idx, 'up')}
                            aria-label="Move question up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon-sm"
                            disabled={idx === questions.length - 1}
                            onClick={() => moveQuestion(idx, 'down')}
                            aria-label="Move question down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 gap-1.5 font-medium"
                          onClick={() => removeQuestion(idx)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </div>
    </div>
  );
}
