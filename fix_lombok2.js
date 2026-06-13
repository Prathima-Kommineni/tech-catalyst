const fs = require('fs');
const path = require('path');

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');

    let modified = false;

    // Check for @RequiredArgsConstructor
    if (content.includes('@RequiredArgsConstructor')) {
        content = content.replace(/import\s+lombok\.RequiredArgsConstructor;\r?\n/g, '');
        content = content.replace(/@RequiredArgsConstructor\r?\n/g, '');
        
        const classMatch = content.match(/public\s+class\s+([A-Za-z0-9_]+)\s*(?:extends\s+[A-Za-z0-9_]+)?\s*(?:implements\s+[A-Za-z0-9_,\s]+)?\s*\{/);
        if (classMatch) {
            const className = classMatch[1];
            const finalFields = [];
            const fieldRegex = /private\s+final\s+([A-Za-z0-9_<>,\s\[\]]+)\s+([A-Za-z0-9_]+);/g;
            let match;
            while ((match = fieldRegex.exec(content)) !== null) {
                finalFields.push({ type: match[1].trim(), name: match[2].trim() });
            }

            if (finalFields.length > 0) {
                const args = finalFields.map(f => `${f.type} ${f.name}`).join(', ');
                let constructorStr = `\n    public ${className}(${args}) {\n`;
                finalFields.forEach(f => {
                    constructorStr += `        this.${f.name} = ${f.name};\n`;
                });
                constructorStr += `    }\n`;

                const classDefIdx = classMatch.index + classMatch[0].length;
                content = content.slice(0, classDefIdx) + constructorStr + content.slice(classDefIdx);
            }
        }
        modified = true;
    }

    // Check for @Slf4j
    if (content.includes('@Slf4j')) {
        content = content.replace(/import\s+lombok\.extern\.slf4j\.Slf4j;\r?\n/g, '');
        content = content.replace(/@Slf4j\r?\n/g, '');
        
        const classMatch = content.match(/public\s+class\s+([A-Za-z0-9_]+)\s*(?:extends\s+[A-Za-z0-9_]+)?\s*(?:implements\s+[A-Za-z0-9_,\s]+)?\s*\{/);
        if (classMatch) {
            const className = classMatch[1];
            const logStr = `\n    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(${className}.class);\n`;
            const classDefIdx = classMatch.index + classMatch[0].length;
            content = content.slice(0, classDefIdx) + logStr + content.slice(classDefIdx);
        }
        modified = true;
    }

    // Builder usages
    // E.g. Inventory.builder().productId(x).build() -> new Inventory(...)
    // To handle this generically, we can just replace the builder pattern in InventoryService and PaymentService.
    // Let's just fix the few specific builder instances we saw.
    if (filePath.includes('InventoryService.java')) {
        content = content.replace(/Inventory\.builder\(\)\s*\.productId\(request\.getProductId\(\)\)\s*\.build\(\)/g, 'new Inventory(null, request.getProductId(), 0, 10, null)');
        content = content.replace(/InventoryResponse\.builder\(\)\s*\.id\(inventory\.getId\(\)\)\s*\.productId\(inventory\.getProductId\(\)\)\s*\.stockQuantity\(inventory\.getStockQuantity\(\)\)\s*\.threshold\(inventory\.getThreshold\(\)\)\s*\.lastUpdated\(inventory\.getLastUpdated\(\)\)\s*\.lowStock\(inventory\.getStockQuantity\(\) <= inventory\.getThreshold\(\)\)\s*\.build\(\)/g, 'new InventoryResponse(inventory.getId(), inventory.getProductId(), inventory.getStockQuantity(), inventory.getThreshold(), inventory.getLastUpdated(), inventory.getStockQuantity() <= inventory.getThreshold())');
        modified = true;
    }

    if (modified) {
        fs.writeFileSync(filePath, content);
        console.log('Fixed ' + filePath);
    }
}

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'target' && file !== '.git') {
                walkDir(fullPath);
            }
        } else if (file.endsWith('.java')) {
            processFile(fullPath);
        }
    }
}

walkDir(path.join(__dirname, 'backend'));
console.log('fix_lombok2 done');
