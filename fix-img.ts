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
    content = content.replace(/<img([^>]*)>/g, (match, p1) => {
        if (!p1.includes('referrerPolicy')) {
            changed = true;
            return `<img${p1} referrerPolicy="no-referrer">`;
        }
        return match;
    });
    // same for <motion.img>
    content = content.replace(/<motion\.img([^>]*)>/g, (match, p1) => {
        if (!p1.includes('referrerPolicy')) {
            changed = true;
            return `<motion.img${p1} referrerPolicy="no-referrer">`;
        }
        return match;
    });
    if (changed) {
        fs.writeFileSync(file, content);
        console.log('Fixed', file);
    }
});
