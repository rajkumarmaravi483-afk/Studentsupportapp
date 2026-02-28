import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { useClasses } from "@/hooks/use-classes";
import { BookMarked, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export function Home() {
  const { data: classes, isLoading } = useClasses();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5 -z-10" />
        <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 border border-primary/20">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Learning Platform</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-serif font-extrabold text-balance mx-auto mb-6 text-foreground">
              Master your syllabus with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">clarity</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-balance">
              Simple, structured, and expertly crafted study materials for Classes 1 to 10. Learn smarter with our NCERT-aligned content.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Classes Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-serif font-bold text-foreground">Select Your Class</h2>
          <div className="h-px flex-1 bg-border/60 mx-8 hidden sm:block" />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-40 bg-card rounded-2xl animate-pulse border border-border" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {classes?.sort((a, b) => a.order - b.order).map((cls, index) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link href={`/class/${cls.id}`} className="block h-full">
                  <div className="h-full bg-card rounded-2xl p-6 border border-border/50 hover-elevate group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <BookMarked className="w-16 h-16 text-primary" />
                    </div>
                    <div className="relative z-10 flex flex-col h-full justify-between">
                      <div>
                        <p className="text-sm font-medium text-primary mb-2">Class</p>
                        <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">{cls.name}</h3>
                      </div>
                      <div className="flex items-center text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors mt-8">
                        View Subjects <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
            {classes?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed border-border">
                No classes available yet. Please check back later.
              </div>
            )}
          </div>
        )}
      </section>
    </Layout>
  );
}
