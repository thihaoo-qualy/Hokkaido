import { copyFile, lstat, mkdir, readdir, readFile, realpath, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
// Static files loaded dynamically by JavaScript. Add your own runtime files here.
const extraFiles = ['inc/header.html', 'inc/footer.html'];
const ignoredDirectories = new Set(['node_modules', 'dist', 'scripts', 'test', 'tests']);
const files = new Set();
const siteOrigin = 'https://build.invalid';

function insideRoot(file) {
    const relative = path.relative(root, file);
    return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

async function exists(file) {
    try { await stat(path.join(root, file)); return true; }
    catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

async function selectMode() {
    const args = process.argv.slice(2);
    let mode = 'auto';
    if (args.length === 1 && args[0].startsWith('--mode=')) mode = args[0].slice(7);
    else if (args.length === 2 && args[0] === '--mode') mode = args[1];
    else if (args.length) throw new Error('Usage: npm run build -- --mode auto|static|wordpress');
    if (!['auto', 'static', 'wordpress'].includes(mode)) throw new Error('Unknown build mode: ' + mode);
    const themeStyle = await exists('style.css');
    const themeEntry = await exists('index.php') || await exists('templates/index.html');
    const themeName = themeStyle && /Theme Name\s*:/i.test(await readFile(path.join(root, 'style.css'), 'utf8'));
    if (mode === 'wordpress' && (!themeName || !themeEntry)) {
        throw new Error('WordPress mode requires root style.css with Theme Name and index.php or templates/index.html.');
    }
    if (mode === 'auto') {
        if (themeName && themeEntry) return 'wordpress';
        if (themeName) throw new Error('Theme entry missing: add index.php or templates/index.html, or use --mode static.');
        return 'static';
    }
    return mode;
}

async function discoverPages(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || ignoredDirectories.has(entry.name)) continue;
        const file = path.join(directory, entry.name);
        if (entry.isDirectory()) await discoverPages(file);
        else if (entry.isFile() && /\.html?$/i.test(entry.name)) await collect(file);
    }
}

async function collect(file) {
    if (!insideRoot(file)) throw new Error('Reference outside project: ' + file);
    const info = await stat(file);
    if (info.isDirectory()) file = path.join(file, 'index.html');
    if (!insideRoot(await realpath(file))) throw new Error('Symlink outside project: ' + file);
    if (files.has(file)) return;
    files.add(file);
    if (!/\.(html?|css)$/i.test(file)) return;
    const text = await readFile(file, 'utf8');
    const references = [];
    if (/\.css$/i.test(file)) {
        const css = text.replace(/\/\*[\s\S]*?\*\//g, '');
        for (const match of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)|@import\s+["']([^"']+)["']/gi)) {
            references.push(match[1] ?? match[2] ?? match[3] ?? match[4]);
        }
    } else {
        const html = text.replace(/<!--[\s\S]*?-->/g, '');
        for (const tag of html.matchAll(/<[a-z][^>]*>/gi)) {
            const route = tag[0].match(/\bdata-route\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
            for (const match of tag[0].matchAll(/\b(src|href|poster)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
                references.push(match[1].toLowerCase() === 'href' && route
                    ? '/' + (route[1] ?? route[2]).replace(/^\/+/, '')
                    : match[2] ?? match[3]);
            }
        }
        for (const match of html.matchAll(/\bsrcset\s*=\s*["']([^"']+)["']/gi)) {
            if (!match[1].trim().startsWith('data:')) {
                references.push(...match[1].split(',').map(candidate => candidate.trim().split(/\s+/)[0]));
            }
        }
    }
    const relative = path.relative(root, file).split(path.sep).join('/');
    // These shared fragments are injected into pages, not served as inc/ pages.
    const base = new URL(extraFiles.includes(relative) ? '/' : relative.split('/').map(encodeURIComponent).join('/'), siteOrigin + '/');
    for (let reference of references) {
        reference = reference.trim().replaceAll('&amp;', '&');
        if (!reference || reference.startsWith('#')) continue;
        const url = new URL(reference, base);
        if (url.origin !== siteOrigin) continue;
        const dependency = path.resolve(root, '.' + decodeURIComponent(url.pathname));
        try { await collect(dependency); }
        catch (error) { throw new Error(relative + ' references "' + reference + '": ' + error.message); }
    }
}

function isDevelopmentFile(name) {
    return /^(?:package(?:-lock)?\.json|npm-shrinkwrap\.json|composer\.(?:json|lock)|(?:pnpm|yarn|bun)\.lockb?|pnpm-lock\.yaml|README(?:\..*)?|AGENTS\.md|SKILL\.md|tsconfig(?:\..*)?\.json|(?:vite|webpack|rollup|postcss|eslint|prettier)\.config\..*)$/i.test(name)
        || /\.(?:log|map|ts|tsx|scss|sass|less|zip|tar|gz|bak)$/i.test(name)
        || /\.(?:test|spec)\.[cm]?js$/i.test(name);
}

async function collectTheme(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        if (entry.name.startsWith('.') && entry.name !== '.htaccess') continue;
        if (ignoredDirectories.has(entry.name) || isDevelopmentFile(entry.name)) continue;
        const file = path.join(directory, entry.name);
        // Do not follow directory links or copy files from outside the theme.
        if (entry.isSymbolicLink()) throw new Error('Theme symlinks are not supported: ' + path.relative(root, file));
        if (entry.isDirectory()) await collectTheme(file);
        else if (entry.isFile()) files.add(file);
    }
}

async function build() {
    const mode = await selectMode();
    if (mode === 'wordpress') {
        // PHP creates URLs/includes dynamically: preserve runtime files, without executing PHP.
        await collectTheme(root);
    } else {
        await discoverPages(root);
        for (const file of extraFiles) await collect(path.resolve(root, file));
        if (!files.has(path.join(root, 'index.html'))) throw new Error('Missing project index.html.');
    }

    // Validate everything before replacing the previous build.
    if (!insideRoot(output) || output === root || path.basename(output) !== 'dist') throw new Error('Unsafe output directory.');
    try {
        if ((await lstat(output)).isSymbolicLink()) throw new Error('dist must not be a symlink.');
        if (!insideRoot(await realpath(output))) throw new Error('dist resolves outside the project.');
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
    await rm(output, { recursive: true, force: true });
    for (const file of [...files].sort()) {
        const target = path.join(output, path.relative(root, file));
        await mkdir(path.dirname(target), { recursive: true });
        await copyFile(file, target);
    }
    console.log('Built ' + files.size + ' runtime files into dist/ (' + mode + ').');
    console.log(mode === 'wordpress'
        ? 'Upload dist/ contents into your WordPress theme folder. PHP requires WordPress; preview in a WordPress installation.'
        : 'Upload dist/ contents to the server.');
}

build().catch(error => {
    console.error('Build failed: ' + error.message);
    process.exitCode = 1;
});
