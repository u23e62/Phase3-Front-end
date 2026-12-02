import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { Compass } from 'lucide-react';
import { RouterProvider, useRouter } from './lib/router';
import { AppProvider, useApp } from './lib/store';
import { EmptyState, ToastProvider, useToast } from './components/ui';
import { Footer, Header, HelpMeNow } from './components/layout';
import SearchPage from './pages/SearchPage';
import TutorPage from './pages/TutorPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import MessagesPage from './pages/MessagesPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    // reducedMotion="user": with the OS setting on, Motion drops transform
    // animations and keeps opacity fades.
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <ToastProvider>
          <AppProvider>
            <Shell />
          </AppProvider>
        </ToastProvider>
      </RouterProvider>
    </MotionConfig>
  );
}

const PROTECTED = [/^\/profile/, /^\/messages/, /^\/admin/];

function Shell() {
  const { path, navigate } = useRouter();
  const { user, redirectAfterLogin, justLoggedOut } = useApp();
  const toast = useToast();
  const needsLogin = !user && PROTECTED.some((r) => r.test(path));

  useEffect(() => {
    if (needsLogin && justLoggedOut.current) {
      // Logging out from a members-only page just takes you home.
      justLoggedOut.current = false;
      navigate('/', { replace: true });
    } else if (needsLogin) {
      redirectAfterLogin.current = path;
      toast('Log in to continue');
      navigate('/login', { replace: true });
    } else {
      justLoggedOut.current = false;
    }
  }, [needsLogin, path, navigate, redirectAfterLogin, justLoggedOut, toast]);

  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-ctl bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header />
      <main id="main" className="min-h-[calc(100dvh-4rem)]">
        {needsLogin ? null : <Route path={path} />}
      </main>
      <Footer />
      <HelpMeNow />
    </>
  );
}

function Route({ path }) {
  let m;
  if (path === '/') return <SearchPage />;
  if ((m = path.match(/^\/tutor\/([\w-]+)\/?$/))) return <TutorPage key={m[1]} id={m[1]} />;
  if (path === '/login') return <AuthPage mode="login" />;
  if (path === '/register') return <AuthPage mode="register" />;
  if (path === '/profile') return <ProfilePage />;
  if ((m = path.match(/^\/messages(?:\/([\w-]+))?\/?$/))) return <MessagesPage id={m[1]} />;
  if (path === '/admin') return <AdminPage />;
  return <NotFound />;
}

function NotFound() {
  const { navigate } = useRouter();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-16">
      <EmptyState icon={Compass} title="That page doesn't exist" action={<button className="btn btn-primary" onClick={() => navigate('/')}>Go to find a tutor</button>}>
        Check the address, or head back to the tutor search.
      </EmptyState>
    </div>
  );
}
