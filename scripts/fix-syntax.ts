import * as fs from 'fs';
import * as path from 'path';

function walk(dir: string): string[] {
    let results: string[] = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = dir + '/' + file;
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk('./src');
files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;
    if (content.includes('/ referrerPolicy="no-referrer">')) {
       content = content.replaceAll('/ referrerPolicy="no-referrer">', ' referrerPolicy="no-referrer" />');
       changed = true;
    }
    if (changed) {
        fs.writeFileSync(file, content);
        console.log('Fixed syntax', file);
    }
});
