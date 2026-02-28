import { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { useSubjects, useCreateSubject, useDeleteSubject } from "@/hooks/use-subjects";
import { useClasses } from "@/hooks/use-classes";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Trash2, Plus, ArrowLeft, BookOpen } from "lucide-react";
import { Link } from "wouter";

export function AdminManageSubjects({ classIdStr }: { classIdStr: string }) {
  const classId = parseInt(classIdStr);
  const { data: classes } = useClasses();
  const classInfo = classes?.find(c => c.id === classId);
  
  const { data: subjects, isLoading } = useSubjects(classId);
  const createSubject = useCreateSubject(classId);
  const deleteSubject = useDeleteSubject(classId);
  
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createSubject.mutate({ name }, {
      onSuccess: () => {
        setIsOpen(false);
        setName("");
      }
    });
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link href="/admin/dashboard">
          <Button variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Classes
          </Button>
        </Link>
      </div>
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-serif font-bold">Subjects for {classInfo?.name || "..."}</h2>
          <p className="text-muted-foreground mt-1">Manage subjects within this class.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Add Subject
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Subject</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Subject Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mathematics" required />
              </div>
              <DialogFooter className="mt-6">
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button type="submit" disabled={createSubject.isPending}>Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-10">Loading subjects...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects?.map((subject) => (
            <Card key={subject.id} className="border-border/60 hover-elevate">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-2 -mr-2"
                    onClick={(e) => { e.preventDefault(); deleteSubject.mutate(subject.id); }}
                    disabled={deleteSubject.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                <h3 className="text-xl font-bold mb-6">{subject.name}</h3>
                
                <Link href={`/admin/subject/${subject.id}/chapters`}>
                  <Button variant="secondary" className="w-full">Manage Chapters</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
          {subjects?.length === 0 && (
            <div className="col-span-full py-20 text-center bg-card rounded-2xl border border-dashed border-border">
              <p className="text-muted-foreground">No subjects added yet.</p>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
