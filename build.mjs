// Panel ve servisi derler. 3D ofisin kaynağı komşu ai-ofis klasöründedir; çıktı ona bağlı değildir.
import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';

const common = { bundle: true, minify: true, legalComments: 'none', logLevel: 'info' };
await Promise.all([
  // OpenChamber paneli modül yükleyemeyen kapalı bir iframe'de açar; bu yüzden tek IIFE.
  build({ ...common, entryPoints: { main: 'src/panel.ts' }, outdir: 'panel', format: 'iife', target: 'es2022' }),
  build({ ...common, minify: false, entryPoints: ['src/service.ts'], outfile: 'service/main.js', platform: 'node', format: 'esm', target: 'node20' }),
  copyFile('src/panel.html', 'panel/index.html'),
]);
