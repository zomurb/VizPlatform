const fs = require('fs');
const path = require('path');

const dir = './src/components/physics';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace container div
  content = content.replace(
    /<div className="flex h-full w-full bg-neutral-950 text-neutral-50">/g,
    '<div className="flex flex-col md:flex-row h-full w-full bg-neutral-950 text-neutral-50">'
  );

  // Replace sidebar div
  content = content.replace(
    /<div className="w-80 bg-neutral-900 border-r border-neutral-800 p-6 flex flex-col gap-8 overflow-y-auto z-10 shadow-2xl">/g,
    '<div className="w-full md:w-80 h-1/2 md:h-full bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 md:p-6 flex flex-col gap-6 md:gap-8 overflow-y-auto z-10 shadow-2xl shrink-0">'
  );

  // Replace back button margin
  content = content.replace(
    /<button onClick=\{onBack\} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-6 transition-colors">/g,
    '<button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 md:mb-6 transition-colors">'
  );

  // Replace canvas container
  content = content.replace(
    /<div ref=\{containerRef\} className="flex-1 relative bg-\[#0a0a0a\]">/g,
    '<div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] min-h-[50vh] md:min-h-0">'
  );
  content = content.replace(
    /<div ref=\{containerRef\} className="flex-1 relative bg-\[#0a0a0a\] overflow-hidden">/g,
    '<div ref={containerRef} className="flex-1 relative bg-[#0a0a0a] overflow-hidden min-h-[50vh] md:min-h-0">'
  );

  fs.writeFileSync(filePath, content);
}
console.log('Done');
