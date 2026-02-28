import { Link } from "wouter";
import { BookOpen, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 glass-panel border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-90 transition-opacity">
            <BookOpen className="w-8 h-8" />
            <span className="font-serif font-bold text-xl hidden sm:block">NCERT Scholar</span>
          </Link>

          <div className="flex-1 max-w-md mx-4 sm:mx-8">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search classes, subjects..." 
                className="w-full pl-9 bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-primary/20 rounded-full transition-all"
              />
            </div>
          </div>

          <Link href="/admin">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground rounded-full">
              <User className="w-4 h-4" />
              <span className="hidden sm:block">Admin</span>
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border/50 bg-card py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <BookOpen className="w-8 h-8 mx-auto mb-4 opacity-50" />
          <p className="font-serif text-lg mb-2">NCERT Scholar</p>
          <p className="text-sm">Empowering students with AI-generated, structured learning content.</p>
          <p className="text-xs mt-8 opacity-60">© {new Date().getFullYear()} Educational Portal. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
