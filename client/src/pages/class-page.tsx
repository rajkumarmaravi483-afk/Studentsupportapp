import { Layout } from "@/components/layout";
import { useSubjects } from "@/hooks/use-subjects";
import { useClasses } from "@/hooks/use-classes";
import { Link } from "wouter";
import { ArrowLeft, Book, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ClassPage({ id }: { id: string }) {
  const classId = parseInt(id);
  const { data: classes } = useClasses();
  const { data: subjects, isLoading } = useSubjects(classId);
  
  const classInfo = classes?.find(c => c.id === classId);

  return (
    <Layout>
      {/* Header */}
      <div className="bg-card border-b border-border/50 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-6 -ml-3 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Classes
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Book className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-bold">{classInfo?.name || "Loading..."}</h1>
              <p className="text-muted-foreground mt-1">Select a subject to view chapters</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-card rounded-xl animate-pulse border border-border" />
            ))}
          </div>
        ) : subjects?.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-2xl border border-dashed border-border">
            <Book className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">No subjects found</h3>
            <p className="text-muted-foreground mt-2">Subjects for this class will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects?.map((subject) => (
              <Link key={subject.id} href={`/subject/${subject.id}`} className="block">
                <div className="bg-card rounded-xl p-6 border border-border/60 hover-elevate flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                      <span className="font-bold text-lg">{subject.name.charAt(0)}</span>
                    </div>
                    <h3 className="text-xl font-bold text-foreground">{subject.name}</h3>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
