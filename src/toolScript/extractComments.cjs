const fs = require("fs");
const path = require("path");
const { Document, Packer, Paragraph, TextRun } = require("docx");

// 只处理 src 文件夹
const targetDir = path.resolve(__dirname, "../../src");
const outputPath = path.resolve(__dirname, "output.docx");

// 递归获取 src 下所有 .js 文件
function getAllJSFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach((file) => {
        const fullPath = path.resolve(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            results = results.concat(getAllJSFiles(fullPath));
        } else if (file.endsWith(".js")) {
            results.push(fullPath);
        }
    });
    return results;
}

// 提取所有 /** */ 或 /* */ 的注释块
function extractAllBlockComments(content) {
    const blockComments = content.match(/\/\*\*?[\s\S]*?\*\//g) || [];
    return blockComments;
}

// 主函数
function main() {
    const files = getAllJSFiles(targetDir);
    const paragraphs = [];

    files.forEach((filePath) => {
        const content = fs.readFileSync(filePath, "utf8");
        const comments = extractAllBlockComments(content);

        comments.forEach((comment) => {
            // 文件路径（相对于 src/）
            const relativePath = path.relative(targetDir, filePath);
            paragraphs.push(new Paragraph({
                children: [new TextRun({
                    text: `File: src/${relativePath}`,
                    bold: true,
                    color: "444444",
                })],
                spacing: { after: 200 },
            }));

            // 注释内容
            paragraphs.push(new Paragraph({
                children: [new TextRun(comment)],
                spacing: { after: 400 },
            }));
        });
    });

    if (paragraphs.length === 0) {
        console.log("❗ 未找到任何注释。");
        return;
    }

    const doc = new Document({
        creator: "Comment Extractor",
        title: "JS 文件注释导出",
        description: "从 src 目录下提取的注释文档",
        sections: [{ children: paragraphs }],
    });

    Packer.toBuffer(doc).then((buffer) => {
        fs.writeFileSync(outputPath, buffer);
        console.log(`✅ 注释已成功导出到：${outputPath}`);
    });
}

main();
