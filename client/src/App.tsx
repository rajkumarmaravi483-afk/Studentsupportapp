import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { Home } from "./pages/home";
import { ClassPage } from "./pages/class-page";
import { SubjectPage } from "./pages/subject-page";
import { ChapterPage } from "./pages/chapter-page";

import { AdminLogin } from "./pages/admin/login";
import { StudentLogin } from "./pages/student/login";
import { AdminDashboard } from "./pages/admin/dashboard";
import { AdminManageSubjects } from "./pages/admin/manage-subjects";
import { AdminManageChapters } from "./pages/admin/manage-chapters";
import { AdminChapterContent } from "./pages/admin/chapter-content";

import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/class/:id">{(params) => <ClassPage id={params.id} />}</Route>
      <Route path="/subject/:id">{(params) => <SubjectPage id={params.id} />}</Route>
      <Route path="/chapter/:id">{(params) => <ChapterPage id={params.id} />}</Route>
      <Route path="/login" component={StudentLogin} />

      {/* Admin Routes */}
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/class/:id/subjects">{(params) => <AdminManageSubjects classIdStr={params.id} />}</Route>
      <Route path="/admin/subject/:id/chapters">{(params) => <AdminManageChapters subjectIdStr={params.id} />}</Route>
      <Route path="/admin/chapter/:id/content">{(params) => <AdminChapterContent chapterIdStr={params.id} />}</Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
