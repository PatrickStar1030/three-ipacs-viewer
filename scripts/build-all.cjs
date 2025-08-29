const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 构建 d3-polygon-mesh-viewer（包含第三方依赖）...\n');

// 1. 清理 build 目录
const buildDir = path.resolve(__dirname, '..', 'build');
if (fs.existsSync(buildDir)) {
  fs.rmSync(buildDir, { recursive: true, force: true });
}
fs.mkdirSync(buildDir, { recursive: true });

// 2. 构建包含第三方依赖的版本
console.log('📦 构建包含第三方依赖的版本...');
try {
  execSync('npx vite build', { stdio: 'inherit' });
  console.log('✓ 构建完成');
} catch (error) {
  console.error('❌ 构建失败:', error.message);
  process.exit(1);
}

// 3. 复制构建文件到 examples 目录
console.log('\n📁 复制到 examples 目录...');
const examplesDir = path.resolve(__dirname, '..', 'examples');
const esmDir = path.join(examplesDir, 'esm');
const umdDir = path.join(examplesDir, 'umd');

// 创建目录
fs.mkdirSync(esmDir, { recursive: true });
fs.mkdirSync(umdDir, { recursive: true });

// 复制 ESM 文件
fs.copyFileSync(
  path.join('build', 'd3-polygon-mesh-viewer.es.js'),
  path.join(esmDir, 'd3-polygon-mesh-viewer.es.js')
);

// 复制 UMD 文件
fs.copyFileSync(
  path.join('build', 'd3-polygon-mesh-viewer.umd.js'),
  path.join(umdDir, 'd3-polygon-mesh-viewer.umd.js')
);

// 将根 index.html 转为 ESM 与 UMD 两种示例
try {
  const rootIndexPath = path.resolve(__dirname, '..', 'index.html');
  if (fs.existsSync(rootIndexPath)) {
    const src = fs.readFileSync(rootIndexPath, 'utf-8');

    // 生成 ESM 版：重写到 examples/esm/index.html
    let esmHtml = src
      .replace(/from\s+["']\.\/src\/index\.ts["']/g, "from \"./d3-polygon-mesh-viewer.es.js\"")
      .replace(/from\s+["']\.\/src\/types\/index\.ts["']/g, "from \"./d3-polygon-mesh-viewer.es.js\"")
      // 测试数据尽量指向 examples/esm/testData.ts（若存在则生效）
      .replace(/from\s+["']\.\/data\/testData\.ts["']/g, "from \"./testData.ts\"");
    fs.writeFileSync(path.join(esmDir, 'index.html'), esmHtml, 'utf-8');

    // 生成 UMD 版：
    // 1) 将 <script type="module"> 换成引入 UMD 与测试数据的两个脚本 + 普通脚本
    // 2) 将 ES import 语句替换为 UMD 全局
    let umdHtml = src;
    umdHtml = umdHtml.replace(
      /<script\s+type=\"module\"\s*>/,
      '<script src="./d3-polygon-mesh-viewer.umd.js"></script>\n<script src="./testData.js"></script>\n<script>'
    );
    // 删除/替换 import 语句
    umdHtml = umdHtml
      .replace(/import\s+\{\s*Viewer\s*\}\s+from\s+["']\.\/src\/index\.ts["'];?/g, '')
      .replace(/import\s+\{\s*FileFormat\s*\}\s+from\s+["']\.\/src\/types\/index\.ts["'];?/g, '')
      .replace(/import\s+testDataObject\s+from\s+["']\.\/data\/testData\.ts["'];?/g, '')
      .replace(
        /(\/\/\s*全局变量|\/\*|<\/script>|$)/,
        'const { Viewer, FileFormat } = window.D3PolygonMeshViewer;\nconst testDataObject = window.testDataObject;\n$1'
      );
    fs.writeFileSync(path.join(umdDir, 'index.html'), umdHtml, 'utf-8');
  }
} catch (e) {
  console.warn('⚠️  同步根 index.html 到示例失败：', e.message);
}

console.log('✓ 文件复制完成');

// 4. 生成 lung STL 文件清单（供 UMD 页面使用，避免 import.meta.glob 不可用）
console.log('\n🗂️ 生成 data/lung STL 文件清单...');
function listStlFilesRecursively(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const it of items) {
    const full = path.join(dir, it.name);
    if (it.isDirectory()) {
      results.push(...listStlFilesRecursively(full));
    } else if (/\.stl$/i.test(it.name)) {
      // 转为以 /data 开头的 URL 路径（保持正斜杠）
      const rel = path.relative(path.resolve(__dirname, '..'), full).split(path.sep).join('/');
      results.push('/' + rel);
    }
  }
  return results;
}

try {
  const lungDir = path.resolve(__dirname, '..', 'data', 'lung');
  const urls = listStlFilesRecursively(lungDir);
  const manifestPath = path.join(umdDir, 'lung-files.json');
  fs.writeFileSync(manifestPath, JSON.stringify(urls, null, 2), 'utf-8');
  console.log(`✓ 已生成 ${path.relative(path.resolve(__dirname, '..'), manifestPath)} （${urls.length} 个文件）`);
} catch (e) {
  console.warn('⚠️  生成 lung 文件清单失败：', e.message);
}

// 5. 验证结果
console.log('\n🎯 验证构建结果...');
const expectedFiles = [
  'build/d3-polygon-mesh-viewer.es.js',
  'build/d3-polygon-mesh-viewer.umd.js',
  'examples/esm/d3-polygon-mesh-viewer.es.js',
  'examples/esm/index.html',
  'examples/umd/d3-polygon-mesh-viewer.umd.js',
  'examples/umd/index.html',
  'examples/umd/lung-files.json'
];

let allFilesExist = true;
expectedFiles.forEach(file => {
  const filePath = path.resolve(__dirname, '..', file);
  const exists = fs.existsSync(filePath);
  const stats = exists ? fs.statSync(filePath) : null;
  const size = exists ? (stats.size / 1024).toFixed(1) : '0';
  console.log(`  ${exists ? '✓' : '❌'} ${file} (${size} KB)`);
  if (!exists) allFilesExist = false;
});

console.log(`\n${allFilesExist ? '✅' : '❌'} 构建完整性检查: ${allFilesExist ? '通过' : '失败'}`);

if (allFilesExist) {
  console.log('\n🎉 d3-polygon-mesh-viewer 构建完成！');
  console.log('\n📁 构建输出:');
  console.log('  build/                           # npm 包文件（包含第三方依赖）');
  console.log('  ├── d3-polygon-mesh-viewer.es.js');
  console.log('  └── d3-polygon-mesh-viewer.umd.js');
  console.log('  examples/                        # 浏览器直接使用文件');
  console.log('  ├── esm/                        # ESM 相关文件');
  console.log('  │   ├── d3-polygon-mesh-viewer.es.js');
  console.log('  │   └── index.html');
  console.log('  └── umd/                        # UMD 相关文件');
  console.log('      ├── d3-polygon-mesh-viewer.umd.js');
  console.log('      └── index.html');
} else {
  console.log('\n⚠️  请检查缺失的文件');
}
