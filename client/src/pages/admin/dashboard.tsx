import { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { useClasses, useCreateClass, useDeleteClass } from "@/hooks/use-classes";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Trash2, Plus, FolderOpen } from "lucide-react";
import { Link } from "wouter";

export function AdminDashboard() {
  const { data: classes, isLoading } = useClasses();
  const createClass = useCreateClass();
  const deleteClass = useDeleteClass();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [order, setOrder] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createClass.mutate({ name, order: parseInt(order) || 0 }, {
      onSuccess: () => {
        setIsOpen(false);
        setName("");
        setOrder("");
      }
    });
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-serif font-bold">Manage Classes</h2>
          <p className="text-muted-foreground mt-1">Add, edit, or remove classes from the system.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 active-elevate-2">
              <Plus className="w-4 h-4" /> Add Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Class</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Class Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Class 10" required />
              </div>
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input type="number" value={order} onChange={(e) => setOrder(e.target.value)} placeholder="e.g. 10" required />
              </div>
              <DialogFooter className="mt-6">
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button type="submit" disabled={createClass.isPending}>Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-10">Loading classes...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes?.sort((a, b) => a.order - b.order).map((cls) => (
            <Card key={cls.id} className="border-border/60 hover-elevate">
              <CardContent className="p-6 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-2 -mr-2"
                    onClick={(e) => { e.preventDefault(); deleteClass.mutate(cls.id); }}
                    disabled={deleteClass.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold mb-1">{cls.name}</h3>
                  <p className="text-sm text-muted-foreground mb-6">Order: {cls.order}</p>
                  <Link href={`/admin/class/${cls.id}/subjects`}>
                    <Button variant="secondary" className="w-full">Manage Subjects</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
          {classes?.length === 0 && (
            <div className="col-span-full py-20 text-center bg-card rounded-2xl border border-dashed border-border">
              <p className="text-muted-foreground">No classes added yet.</p>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
