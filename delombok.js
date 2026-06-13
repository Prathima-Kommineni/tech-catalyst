const fs = require('fs');
const path = require('path');

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');

    // If file doesn't have @Data, @Getter, @Setter, @NoArgsConstructor, @AllArgsConstructor, return
    if (!/@(Data|Getter|Setter|NoArgsConstructor|AllArgsConstructor|Builder)/.test(content)) {
        return;
    }

    console.log(`Processing ${filePath}`);

    // Remove lombok imports and annotations
    content = content.replace(/import\s+lombok\.[^;]+;\r?\n/g, '');
    content = content.replace(/@(Data|Getter|Setter|NoArgsConstructor|AllArgsConstructor|Builder)(\([^)]*\))?\r?\n/g, '');

    // Extract class name
    const classMatch = content.match(/public\s+class\s+([A-Za-z0-9_]+)\s*(?:extends\s+[A-Za-z0-9_]+)?\s*(?:implements\s+[A-Za-z0-9_,\s]+)?\s*\{/);
    if (!classMatch) return;
    const className = classMatch[1];

    // Find fields
    const fieldRegex = /private\s+([A-Za-z0-9_<>,\s\[\]]+)\s+([A-Za-z0-9_]+)(?:\s*=\s*[^;]+)?;/g;
    let match;
    const fields = [];
    while ((match = fieldRegex.exec(content)) !== null) {
        fields.push({
            type: match[1].trim(),
            name: match[2].trim()
        });
    }

    // Generate getters and setters
    let injectedMethods = '\n';
    
    // Default constructor
    injectedMethods += `    public ${className}() {}\n\n`;

    // All args constructor
    if (fields.length > 0) {
        const args = fields.map(f => `${f.type} ${f.name}`).join(', ');
        injectedMethods += `    public ${className}(${args}) {\n`;
        fields.forEach(f => {
            injectedMethods += `        this.${f.name} = ${f.name};\n`;
        });
        injectedMethods += `    }\n\n`;
    }

    // Getters and Setters
    fields.forEach(f => {
        const capitalizedName = f.name.charAt(0).toUpperCase() + f.name.slice(1);
        
        // Getter
        injectedMethods += `    public ${f.type} get${capitalizedName}() {\n        return ${f.name};\n    }\n\n`;
        
        // Setter
        injectedMethods += `    public void set${capitalizedName}(${f.type} ${f.name}) {\n        this.${f.name} = ${f.name};\n    }\n\n`;
    });

    // Insert methods before the last closing brace
    const lastBraceIndex = content.lastIndexOf('}');
    if (lastBraceIndex !== -1) {
        content = content.slice(0, lastBraceIndex) + injectedMethods + content.slice(lastBraceIndex);
    }

    fs.writeFileSync(filePath, content);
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
console.log('Delombok complete.');
