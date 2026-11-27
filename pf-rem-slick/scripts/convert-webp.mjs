import { mkdir, readdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

const supported = /\.(jpe?g|png)$/i;

async function main() {
    const { values, positionals: inputs } = parseArgs({
        allowPositionals: true,
        options: {
            overwrite: { type: 'boolean', default: false },
            quality: { type: 'string', default: '90' },
            lossless: { type: 'boolean', default: false },
            help: { type: 'boolean', default: false }
        }
    });
    const overwrite = values.overwrite;
    if (values.help) {
        console.log('Selected files (WebP saved beside originals):');
        console.log('  npm run images:webp -- image1.png image2.jpg [--overwrite]');
        console.log('Folder mode (recursive, subfolders preserved):');
        console.log('  npm run images:webp -- [input-folder] [output-folder] [--overwrite]');
        console.log('Defaults: assets/images -> assets/images/webp, quality 90. Existing WebP files are skipped.');
        console.log('Options: --quality 1-100 (default 90), --lossless, --overwrite, --help');
        console.log('--quality=90 is also supported. --lossless takes precedence over quality.');
        return;
    }
    if (!/^\d+$/.test(values.quality) || Number(values.quality) < 1 || Number(values.quality) > 100) {
        throw new Error('--quality must be an integer from 1 to 100.');
    }
    const webpOptions = values.lossless ? { lossless: true } : { quality: Number(values.quality) };
    const first = path.resolve(inputs[0] || 'assets/images');
    const firstStat = await stat(first);
    const jobs = [];
    const destinations = new Map();
    function add(source, target) {
        const key = target.toLowerCase();
        if (destinations.has(key)) {
            if (destinations.get(key) === source) return;
            throw new Error('Duplicate WebP filename: ' + target + '. Rename one of the source images.');
        }
        destinations.set(key, source);
        jobs.push({ source, target });
    }
    if (firstStat.isFile()) {
        for (const item of inputs) {
            const source = path.resolve(item);
            if (!(await stat(source)).isFile() || !supported.test(source)) {
                throw new Error('Selected-file mode requires JPG, JPEG, or PNG files: ' + item);
            }
            add(source, source.replace(/\.[^.]+$/, '.webp'));
        }
    } else if (firstStat.isDirectory()) {
        if (inputs.length > 2) throw new Error('Folder mode accepts only input and output folders. Use --help.');
        const output = path.resolve(inputs[1] || path.join(first, 'webp'));
        const relativeInput = path.relative(output, first);
        if (!relativeInput || (!relativeInput.startsWith('..' + path.sep) && relativeInput !== '..' && !path.isAbsolute(relativeInput))) {
            throw new Error('Output must not equal or contain the input folder.');
        }
        async function collect(directory) {
            for (const entry of await readdir(directory, { withFileTypes: true })) {
                const source = path.join(directory, entry.name);
                if (source.toLowerCase() === output.toLowerCase()) continue;
                if (entry.isDirectory()) await collect(source);
                else if (entry.isFile() && supported.test(source)) {
                    add(source, path.join(output, path.relative(first, source).replace(/\.[^.]+$/, '.webp')));
                }
            }
        }
        await collect(first);
    } else {
        throw new Error('Input must be an image file or folder.');
    }
    let converted = 0;
    let skipped = 0;
    for (const { source, target } of jobs) {
        if (!overwrite) {
            try {
                await stat(target);
                console.log('Skipped existing: ' + path.relative(process.cwd(), target));
                skipped++;
                continue;
            } catch (error) {
                if (error.code !== 'ENOENT') throw error;
            }
        }
        await mkdir(path.dirname(target), { recursive: true });
        // Buffers avoid native image-library limitations with long Windows paths.
        const buffer = await sharp(await readFile(source)).rotate().webp(webpOptions).toBuffer();
        try {
            // Exclusive creation also protects files created by another process during conversion.
            await writeFile(target, buffer, { flag: overwrite ? 'w' : 'wx' });
        } catch (error) {
            if (!overwrite && error.code === 'EEXIST') {
                console.log('Skipped existing: ' + path.relative(process.cwd(), target));
                skipped++;
                continue;
            }
            throw error;
        }
        converted++;
        console.log(path.relative(process.cwd(), source) + ' -> ' + path.relative(process.cwd(), target));
    }
    console.log('Converted ' + converted + ', skipped ' + skipped + '. Originals preserved.');
    if (!jobs.length) console.log('No JPG or PNG images found.');
}

main().catch(error => {
    console.error('WebP conversion failed: ' + error.message);
    process.exitCode = 1;
});
