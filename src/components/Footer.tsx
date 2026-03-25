import React from 'react';
import { Github, Instagram, Send, Code2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-12 pt-6 pb-2 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-400 gap-4 sm:gap-0 w-full">
      <div>Developed by <span className="text-white font-medium">zomurb</span></div>
      <div className="flex flex-wrap justify-center items-center gap-4">
        <a href="https://g.dev/zomurb" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-1.5">
          <Code2 className="w-3.5 h-3.5" />
          g.dev/zomurb
        </a>
        <a href="https://github.com/zomurb" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-1.5">
          <Github className="w-3.5 h-3.5" />
          github.com/zomurb
        </a>
        <a href="https://instagram.com/zomurb" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-1.5">
          <Instagram className="w-3.5 h-3.5" />
          instagram.com/zomurb
        </a>
        <a href="https://t.me/zomurb" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-1.5">
          <Send className="w-3.5 h-3.5" />
          t.me/zomurb
        </a>
      </div>
    </footer>
  );
}
