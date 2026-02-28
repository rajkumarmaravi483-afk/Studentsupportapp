import { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { useChapter } from "@/hooks/use-chapters";
import { useNotes, useCreateNote, useDeleteNote, useQuestions, useCreateQuestion, useDeleteQuestion, useAiGenerate } from "@/hooks/use-content";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, Plus, ArrowLeft, Sparkles, BrainCircuit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AdminChapterContent({ chapterIdStr }: { chapterIdStr: string }) {
  const chapterId = parseInt(chapterIdStr);
  const { data: chapter } = useChapter(chapterId);
  const { data: notes } = useNotes(chapterId);
  const { data: questions } = useQuestions(chapterId);
  
  const createNote = useCreateNote(chapterId);
  const deleteNote = useDeleteNote(chapterId);
  const createQuestion = useCreateQuestion(chapterId);
  const deleteQuestion = useDeleteQuestion(chapterId);
  const aiGenerate = useAiGenerate();
  const { toast } = useToast();

  // Note Dialog
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");

  // Question Dialog
  const [qOpen, setQOpen] = useState(false);
  const [qType, setQType] = useState("important");
  const [qText, setQText] = useState("");
  const [aText, setAText] = useState("");
  const [qStep, setQStep] = useState("");

  // AI State
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiType, setAiType] = useState("questions");
  const [aiResult, setAiResult] = useState("");

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    createNote.mutate({ title: noteTitle, content: noteContent }, {
      onSuccess: () => {
        setNoteOpen(false);
        setNoteTitle("");
        setNoteContent("");
      }
    });
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    createQuestion.mutate({ 
      type: qType, 
      questionText: qText, 
      answerText: aText, 
      stepByStep: qStep || null 
    }, {
      onSuccess: () => {
        setQOpen(false);
        setQText("");
        setAText("");
        setQStep("");
      }
    });
  };

  const handleGenerateAI = async () => {
    try {
      const res = await aiGenerate.mutateAsync({ 
        chapterId, 
        type: aiType, 
        prompt: aiPrompt 
      });
      setAiResult(res.generatedText);
      toast({ title: "Content Generated!" });
    } catch (err) {
      toast({ title: "Generation Failed", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="-ml-3 text-muted-foreground" onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Chapters
        </Button>
      </div>
      
      <div className="mb-8">
        <h2 className="text-3xl font-serif font-bold">Content: {chapter?.name || "..."}</h2>
        <p className="text-muted-foreground mt-1">Manage notes, questions, and generate AI content.</p>
      </div>

      <Tabs defaultValue="notes" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-12 p-1 bg-card border border-border mb-8">
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="questions">Questions & Answers</TabsTrigger>
          <TabsTrigger value="ai" className="text-primary data-[state=active]:bg-primary/10">
            <Sparkles className="w-4 h-4 mr-2" /> AI Assistant
          </TabsTrigger>
        </TabsList>

        {/* NOTES TAB */}
        <TabsContent value="notes">
          <div className="flex justify-end mb-4">
            <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" /> Add Note Block</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader><DialogTitle>Add Note</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateNote} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input value={noteTitle} onChange={e => setNoteTitle(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Content</Label>
                    <Textarea value={noteContent} onChange={e => setNoteContent(e.target.value)} rows={10} required />
                  </div>
                  <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit" disabled={createNote.isPending}>Save Note</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {notes?.map(note => (
              <Card key={note.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xl">{note.title}</CardTitle>
                  <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => deleteNote.mutate(note.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none text-muted-foreground whitespace-pre-wrap">{note.content}</div>
                </CardContent>
              </Card>
            ))}
            {notes?.length === 0 && <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border border-dashed">No notes yet.</div>}
          </div>
        </TabsContent>

        {/* QUESTIONS TAB */}
        <TabsContent value="questions">
          <div className="flex justify-end mb-4">
            <Dialog open={qOpen} onOpenChange={setQOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" /> Add Q&A</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader><DialogTitle>Add Question</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateQuestion} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={qType} onValueChange={setQType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="important">Important Question</SelectItem>
                        <SelectItem value="practice">Practice Exercise</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Question</Label>
                    <Input value={qText} onChange={e => setQText(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Answer</Label>
                    <Textarea value={aText} onChange={e => setAText(e.target.value)} rows={4} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Step-by-step Solution (Optional)</Label>
                    <Textarea value={qStep} onChange={e => setQStep(e.target.value)} rows={4} placeholder="Great for math or complex science answers" />
                  </div>
                  <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit" disabled={createQuestion.isPending}>Save Question</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {questions?.map(q => (
              <Card key={q.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded">{q.type}</span>
                    <CardTitle className="text-lg">{q.questionText}</CardTitle>
                  </div>
                  <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => deleteQuestion.mutate(q.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground whitespace-pre-wrap mb-4"><strong className="text-muted-foreground mr-2">A:</strong>{q.answerText}</p>
                  {q.stepByStep && (
                    <div className="pl-4 border-l-2 border-border text-muted-foreground text-sm whitespace-pre-wrap">
                      <strong className="block mb-1 text-primary">Steps:</strong>
                      {q.stepByStep}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {questions?.length === 0 && <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border border-dashed">No questions yet.</div>}
          </div>
        </TabsContent>

        {/* AI GENERATOR TAB */}
        <TabsContent value="ai">
          <Card className="border-primary/20 shadow-lg shadow-primary/5">
            <CardHeader className="bg-primary/5 border-b border-border/50">
              <CardTitle className="flex items-center gap-2 text-primary">
                <BrainCircuit className="w-6 h-6" /> Generate NCERT-Based Content
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Content Type to Generate</Label>
                    <Select value={aiType} onValueChange={setAiType}>
                      <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="questions">Important Q&A</SelectItem>
                        <SelectItem value="practice">Practice Exercises</SelectItem>
                        <SelectItem value="notes">Chapter Notes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Custom Prompt / Instructions (Optional)</Label>
                    <Input 
                      className="h-12"
                      placeholder="e.g. Focus on thermodynamics, give 5 hard questions..." 
                      value={aiPrompt} 
                      onChange={e => setAiPrompt(e.target.value)} 
                    />
                  </div>
                </div>

                <Button 
                  onClick={handleGenerateAI} 
                  disabled={aiGenerate.isPending}
                  className="w-full h-12 text-lg gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 active-elevate-2 shadow-lg"
                >
                  <Sparkles className="w-5 h-5" /> 
                  {aiGenerate.isPending ? "Generating via AI..." : "Generate Content"}
                </Button>

                {aiResult && (
                  <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4">
                    <Label className="text-lg">Generated Result</Label>
                    <Textarea 
                      value={aiResult} 
                      onChange={(e) => setAiResult(e.target.value)}
                      rows={15} 
                      className="font-mono text-sm leading-relaxed"
                    />
                    <p className="text-sm text-muted-foreground">
                      * You can copy this generated content and paste it into the Notes or Questions tab manually to save it.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </AdminLayout>
  );
}
