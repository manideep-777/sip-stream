export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground py-6">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm">
          &copy; {new Date().getFullYear()} SipStream. All rights reserved.
        </p>
        <p className="text-xs mt-1">
          Crafted with <span role="img" aria-label="coffee">☕</span> by Coffee Lovers
        </p>
      </div>
    </footer>
  );
}
