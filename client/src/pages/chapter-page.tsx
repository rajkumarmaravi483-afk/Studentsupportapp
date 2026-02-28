import { Layout } from "@/components/layout";
import { useChapter } from "@/hooks/use-chapters";
import { useNotes, useQuestions } from "@/hooks/use-content";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, BrainCircuit, GraduationCap, Info } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";

export function ChapterPage({ id }: { id: string }) {
  const chapterId = parseInt(id);
  const { data: chapter, isLoading: loadingChapter } = useChapter(chapterId);
  const { data: notes, isLoading: loadingNotes } = useNotes(chapterId);
  const { data: questions, isLoading: loadingQuestions } = useQuestions(chapterId);

  const importantQuestions = questions?.filter(q => q.type === "important") || [];
  const practiceQuestions = questions?.filter(q => q.type === "practice") || [];

  if (loadingChapter) {
    return <Layout><div className="p-20 text-center">Loading chapter...</div></Layout>;
  }

  if (!chapter) {
    return <Layout><div className="p-20 text-center">Chapter not found</div></Layout>;
  }

  return (
    <Layout>
      {/* Header */}
      <div className="bg-card border-b border-border/50 pt-10 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button variant="ghost" size="sm" className="mb-6 -ml-3 text-muted-foreground hover:text-foreground" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Subject
          </Button>
          <div className="flex gap-4 items-start">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shrink-0 shadow-lg">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-serif font-bold text-foreground leading-tight">{chapter.name}</h1>
              {chapter.overview && (
                <p className="text-lg text-muted-foreground mt-4 leading-relaxed">
                  {chapter.overview}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Tabs defaultValue="notes" className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-14 p-1 bg-muted rounded-xl mb-8">
            <TabsTrigger value="notes" className="rounded-lg text-base data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary">
              <BookOpen className="w-4 h-4 mr-2" /> Notes
            </TabsTrigger>
            <TabsTrigger value="important" className="rounded-lg text-base data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary">
              <BrainCircuit className="w-4 h-4 mr-2" /> Important Q&A
            </TabsTrigger>
            <TabsTrigger value="practice" className="rounded-lg text-base data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary">
              <Info className="w-4 h-4 mr-2" /> Practice
            </TabsTrigger>
          </TabsList>

          {/* Notes Tab */}
          <TabsContent value="notes" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {loadingNotes ? (
              <div className="h-64 bg-card rounded-2xl animate-pulse" />
            ) : notes?.length === 0 ? (
              <EmptyState title="No notes available" description="Study materials for this chapter are coming soon." />
            ) : (
              notes?.map(note => (
                <Card key={note.id} className="p-8 rounded-2xl border-border/60 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="text-2xl font-bold mb-4 font-serif text-foreground">{note.title}</h3>
                  <div className="prose prose-slate max-w-none text-muted-foreground whitespace-pre-wrap">
                    {note.content}
                  </div>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Important Q&A Tab */}
          <TabsContent value="important" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {loadingQuestions ? (
              <div className="h-64 bg-card rounded-2xl animate-pulse" />
            ) : importantQuestions.length === 0 ? (
              <EmptyState title="No questions available" description="Important Q&A will be added soon." />
            ) : (
              importantQuestions.map((q, i) => (
                <Card key={q.id} className="p-8 rounded-2xl border-border/60 shadow-sm">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                      Q{i + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xl font-bold text-foreground mb-4">{q.questionText}</h4>
                      <div className="bg-muted/30 p-6 rounded-xl border border-border/50">
                        <span className="text-xs font-bold uppercase tracking-wider text-accent mb-2 block">Answer</span>
                        <div className="prose prose-slate max-w-none text-foreground whitespace-pre-wrap">
                          {q.answerText}
                        </div>
                        {q.stepByStep && (
                          <div className="mt-6 pt-6 border-t border-border">
                            <span className="text-xs font-bold uppercase tracking-wider text-primary mb-2 block">Step-by-Step Solution</span>
                            <div className="prose prose-slate max-w-none text-muted-foreground whitespace-pre-wrap">
                              {q.stepByStep}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Practice Tab */}
          <TabsContent value="practice" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             {loadingQuestions ? (
              <div className="h-64 bg-card rounded-2xl animate-pulse" />
            ) : practiceQuestions.length === 0 ? (
              <EmptyState title="No practice exercises" description="Exercises will be added soon." />
            ) : (
              practiceQuestions.map((q, i) => (
                <Card key={q.id} className="p-8 rounded-2xl border-border/60 shadow-sm">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center font-bold shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xl font-bold text-foreground mb-4">{q.questionText}</h4>
                      <details className="group">
                        <summary className="cursor-pointer text-sm font-medium text-primary hover:text-primary/80 select-none">
                          View Answer
                        </summary>
                        <div className="mt-4 bg-muted/30 p-6 rounded-xl border border-border/50 animate-in fade-in slide-in-from-top-2">
                          <div className="prose prose-slate max-w-none text-foreground whitespace-pre-wrap">
                            {q.answerText}
                          </div>
                          {q.stepByStep && (
                            <div className="mt-4 pt-4 border-t border-border text-muted-foreground whitespace-pre-wrap">
                              <strong className="text-foreground block mb-1">Steps:</strong>
                              {q.stepByStep}
                            </div>
                          )}
                        </div>
                      </details>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function EmptyState({ title, description }: { title: string, description: string }) {
  return (
    <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border shadow-sm">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
        <Info className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-medium text-foreground">{title}</h3>
      <p className="text-muted-foreground mt-2">{description}</p>
    </div>
  );
}
