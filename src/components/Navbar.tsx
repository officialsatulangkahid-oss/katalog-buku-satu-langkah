import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogIn, LogOut, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import logo from '@/assets/logo-satu-langkah.png';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const navLinkClass = (path: string) =>
    `flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-primary text-primary-foreground'
        : 'text-foreground/70 hover:text-foreground hover:bg-muted'
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Logo Satu Langkah" className="h-9 w-9 object-contain" />
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight text-foreground">Satu Langkah</span>
            <span className="text-xs font-medium text-muted-foreground">Books</span>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          <Link to="/" className={navLinkClass('/')}>
            <Library className="h-4 w-4" />
            <span className="hidden sm:inline">Katalog</span>
          </Link>

          {isAdmin && (
            <Link to="/dashboard" className={navLinkClass('/dashboard')}>
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          )}

          {user ? (
            <Button variant="ghost" size="sm" onClick={handleLogout} className="ml-2 text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          ) : (
            <Link to="/login">
              <Button variant="ghost" size="sm" className="ml-2 text-muted-foreground hover:text-foreground">
                <LogIn className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Login</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
