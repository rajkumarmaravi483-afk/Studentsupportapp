import { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { useChapters, useCreateChapter, useDeleteChapter } from "@/hooks/use-chapters";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Trash2, Plus, ArrowLeft, FileText, Edit } from "lucide-react";
import { Link } from "wouter";

export function AdminManageChapters({ subjectIdStr }: { subjectIdStr: string }) {
  const subjectId = parseInt(subjectIdStr);
  const { data: chapters, isLoading } = useChapters(subjectId);
  const createChapter = useCreateChapter(subjectId);
  const deleteChapter = useDeleteChapter(subjectId);
  
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [overview, setOverview] = useState("");
  const [order, setOrder] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createChapter.mutate({ 
      name, 
      overview: overview || null, 
      order: parseInt(order) || 0 
    }, {
      onSuccess: () => {
        setIsOpen(false);
        setName("");
        setOverview("");
        setOrder("");
      }
    });
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="-ml-3 text-muted-foreground" onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
      </div>
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-serif font-bold">Manage Chapters</h2>
          <p className="text-muted-foreground mt-1">Add chapters and organize their content.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Add Chapter
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Chapter</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Chapter Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Overview (Optional)</Label>
                <Textarea value={overview} onChange={(e) => setOverview(e.target.value)} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} required />
              </div>
              <DialogFooter className="mt-6">
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button type="submit" disabled={createChapter.isPending}>Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-10">Loading chapters...</div>
      ) : (
        <div className="space-y-4">
          {chapters?.sort((a, b) => a.order - b.order).map((chapter) => (
            <Card key={chapter.id} className="border-border/60">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center font-bold text-lg text-secondary-foreground shrink-0">
                    {chapter.order}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-1">{chapter.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1 max-w-xl">{chapter.overview || "No overview provided."}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Link href={`/admin/chapter/${chapter.id}/content`}>
                    <Button variant="secondary" className="gap-2">
                      <Edit className="w-4 h-4" /> Edit Content
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => deleteChapter.mutate(chapter.id)}
                    disabled={deleteChapter.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {chapters?.length === 0 && (
            <div className="py-20 text-center bg-card rounded-2xl border border-dashed border-border">
              <p className="text-muted-foreground">No chapters added yet.</p>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
