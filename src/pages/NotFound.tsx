import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <Helmet>
        <title>Page Not Found | Scorpion Express</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="text-primary underline hover:text-primary/90">
          Return to Home
        </a>
        <nav aria-label="Other pages" className="mt-4 flex flex-wrap justify-center gap-2">
          <Button asChild variant="link"><Link to="/#services">Services</Link></Button>
          <Button asChild variant="link"><Link to="/contact">Contact</Link></Button>
          <Button asChild variant="link"><Link to="/customer-portal">Customer Portal</Link></Button>
        </nav>
      </div>
    </div>
  );
};

export default NotFound;
