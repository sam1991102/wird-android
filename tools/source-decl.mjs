// بيجيب تعريفات من ملف مصدر بأسمائها عن طريق محلل TypeScript، عشان الفحوصات ما تعتمدش على شكل كتابة الكود.
import ts from 'typescript';

function visit(node, find) {
  return find(node) || ts.forEachChild(node, child => visit(child, find));
}

/** نص التعريفات المطلوبة بنفس ترتيبها في الملف. بيرمي خطأ لو اسم ناقص. */
export function declarations(source, names) {
  const file = ts.createSourceFile('source.js', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const found = new Map();
  visit(file, node => {
    const name = (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) && node.name?.getText(file);
    if (name && names.includes(name) && !found.has(name)) {
      const keyword = ts.isVariableDeclaration(node) ? 'var ' : '';
      found.set(name, { at: node.pos, text: keyword + node.getText(file) + ';' });
    }
  });
  const missing = names.filter(name => !found.has(name));
  if (missing.length) throw Error('Missing declarations: ' + missing.join(', '));
  return [...found.values()].sort((a, b) => a.at - b.at).map(entry => entry.text).join('\n');
}

/** قيمة مصفوفة أو نص أو رقم مكتوبين حرفيًا في المصدر. */
export function literal(source, name) {
  const file = ts.createSourceFile('value.js', declarations(source, [name]), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const read = node => ts.isArrayLiteralExpression(node) ? node.elements.map(read)
    : ts.isStringLiteralLike(node) ? node.text
    : ts.isNumericLiteral(node) ? Number(node.text)
    : (() => { throw Error('Not a literal: ' + node.getText(file)); })();
  return read(file.statements[0].declarationList.declarations[0].initializer);
}

/** أسماء مفاتيح كل الكائنات في المصدر ونوع قيمة كل واحد: نص أو دالة. */
export function objectKeys(source) {
  const file = ts.createSourceFile('source.js', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const keys = { text: new Set(), action: new Set() };
  visit(file, node => {
    if (!ts.isPropertyAssignment(node)) return;
    const name = node.name.text;
    if (ts.isStringLiteralLike(node.initializer) && node.initializer.text.startsWith('<')) keys.text.add(name);
    if (ts.isArrowFunction(node.initializer)) keys.action.add(name);
  });
  return keys;
}

/** بصمة التعريفات من غير تنسيق ولا تعليقات: تعريفين متطابقين في المنطق ليهم نفس البصمة. */
export function fingerprint(source, names) {
  const file = ts.createSourceFile('source.js', declarations(source, names), ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  const write = node => {
    if (ts.isParenthesizedExpression(node)) return write(node.expression);
    if (ts.isEmptyStatement(node)) return '';
    const children = [];
    ts.forEachChild(node, child => { children.push(write(child)) });
    const value = ts.isNumericLiteral(node) ? Number(node.text) : node.text ?? '';
    // Operators and let/const live outside ordinary child nodes.
    const extra = [node.operator, node.operatorToken?.kind, ts.isVariableDeclarationList(node) && node.flags & ts.NodeFlags.BlockScoped];
    return `(${node.kind} ${JSON.stringify(value)} ${extra.join()} ${children.join('')})`;
  };
  return file.statements.map(write).join('');
}
