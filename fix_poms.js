const fs = require('fs');
const path = require('path');

function removeLombok(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Remove lombok dependency block
    const lombokRegex = /<dependency>\s*<groupId>org\.projectlombok<\/groupId>\s*<artifactId>lombok<\/artifactId>[\s\S]*?<\/dependency>/g;
    content = content.replace(lombokRegex, '');

    // Remove lombok plugin exclude block if exists
    const pluginRegex = /<plugin>\s*<groupId>org\.springframework\.boot<\/groupId>\s*<artifactId>spring-boot-maven-plugin<\/artifactId>\s*<configuration>\s*<excludes>\s*<exclude>\s*<groupId>org\.projectlombok<\/groupId>\s*<artifactId>lombok<\/artifactId>\s*<\/exclude>\s*<\/excludes>\s*<\/configuration>\s*<\/plugin>/g;
    content = content.replace(pluginRegex, '');

    // Also remove the explicit maven-compiler-plugin we added earlier, if any
    const compilerRegex = /<plugin>\s*<groupId>org\.apache\.maven\.plugins<\/groupId>\s*<artifactId>maven-compiler-plugin<\/artifactId>\s*<configuration>\s*<annotationProcessorPaths>\s*<path>\s*<groupId>org\.projectlombok<\/groupId>\s*<artifactId>lombok<\/artifactId>[\s\S]*?<\/path>\s*<\/annotationProcessorPaths>\s*<\/configuration>\s*<\/plugin>/g;
    content = content.replace(compilerRegex, '');

    fs.writeFileSync(filePath, content);
    console.log('Fixed ' + filePath);
}

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'target' && file !== '.git') {
                walkDir(fullPath);
            }
        } else if (file === 'pom.xml') {
            removeLombok(fullPath);
        }
    }
}

walkDir(path.join(__dirname, 'backend'));
