import { Layout } from "@/components/layout";
import { useChapters } from "@/hooks/use-chapters";
import { Link } from "wouter";
import { ArrowLeft, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SubjectPage({ id }: { id: string }) {
  const subjectId = parseInt(id);
  const { data: chapters, isLoading } = useChapters(subjectId);

  return (
    <Layout>
      <div className="bg-gradient-to-r from-primary/5 to-accent/5 border-b border-border/50 pt-10 pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button variant="ghost" size="sm" className="mb-6 -ml-3 text-muted-foreground hover:text-foreground" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <h1 className="text-4xl font-serif font-bold mb-4">Chapters Overview</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Dive into the curriculum. Select a chapter below to access notes, important questions, and practice exercises.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-card rounded-2xl animate-pulse border border-border" />
            ))}
          </div>
        ) : chapters?.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border shadow-sm">
            <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">No chapters available</h3>
            <p className="text-muted-foreground mt-2">Content is currently being prepared.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {chapters?.sort((a, b) => a.order - b.order).map((chapter, index) => (
              <Link key={chapter.id} href={`/chapter/${chapter.id}`} className="block group">
                <div className="bg-card rounded-2xl p-6 sm:p-8 border border-border/60 hover-elevate flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0 mt-1">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                        {chapter.name}
                      </h3>
                      <p className="text-muted-foreground line-clamp-2">
                        {chapter.overview || "Click to view detailed chapter notes and questions."}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 sm:self-center self-start pl-16 sm:pl-0">
                    <div className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-secondary text-secondary-foreground font-medium group-hover:bg-primary group-hover:text-primary-foreground transition-colors gap-2">
                      Start <ArrowRight className="w-4 h-4" />
                    </div>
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
