/*
Language: CFML
Description: ColdFusion Markup Language, in both its script and tag syntax
Category: web
Author: Exercism
Website: https://cfdocs.org/

Originally forked from src/cfml-highlightjs.ts in
https://github.com/websolete/markdown-cfml-syntax
Copyright (c) 2025 Local Development (Kevin Miller), MIT License.
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

const IDENT = /[a-zA-Z_$][\w$]*/;

// Built-in functions, highlighted when they are called without an object in
// front, as in `len(name)`. Member calls like `name.len()` are method calls.
const BUILT_INS = [
  "abs", "acos", "arrayAppend", "arrayAvg", "arrayClear", "arrayClone",
  "arrayContains", "arrayContainsNoCase", "arrayDeleteAt", "arrayDelete",
  "arrayEach", "arrayEvery", "arrayFilter", "arrayFind", "arrayFindAll",
  "arrayFindNoCase", "arrayFirst", "arrayIndexExists", "arrayInsertAt",
  "arrayIsDefined", "arrayIsEmpty", "arrayLast", "arrayLen", "arrayMap",
  "arrayMax", "arrayMerge", "arrayMin", "arrayNew", "arrayPop", "arrayPrepend",
  "arrayPush", "arrayReduce", "arrayResize", "arrayReverse", "arraySet",
  "arrayShift", "arraySlice", "arraySome", "arraySort", "arraySum", "arraySwap",
  "arrayToList", "asc", "asin", "atan", "atn", "binaryDecode", "binaryEncode",
  "bitAnd", "bitMaskClear", "bitMaskRead", "bitMaskSet", "bitNot", "bitOr",
  "bitSHLN", "bitSHRN", "bitXor", "callStackGet", "canonicalize", "ceiling",
  "charsetDecode", "charsetEncode", "chr", "compare", "compareNoCase", "cos",
  "createDate", "createDateTime", "createObject", "createODBCDate",
  "createODBCDateTime", "createODBCTime", "createTime", "createTimeSpan",
  "createUUID", "dateAdd", "dateCompare", "dateDiff", "dateFormat", "datePart",
  "dateTimeFormat", "day", "dayOfWeek", "dayOfYear", "daysInMonth",
  "daysInYear", "de", "decimalFormat", "decrementValue", "decrypt",
  "deserializeJSON", "directoryCreate", "directoryDelete", "directoryExists",
  "directoryList", "dollarFormat", "duplicate", "encodeForHTML", "encrypt",
  "evaluate", "exp", "expandPath", "fileAppend", "fileCopy", "fileDelete",
  "fileExists", "fileMove", "fileRead", "fileWrite", "find", "findNoCase",
  "findOneOf", "firstDayOfMonth", "fix", "floor", "formatBaseN",
  "generateSecretKey", "getApplicationMetadata", "getComponentMetadata",
  "getCurrentTemplatePath", "getDirectoryFromPath", "getFileFromPath",
  "getFunctionList", "getMetadata", "getTickCount", "hash", "hmac", "hour",
  "htmlEditFormat", "iif", "incrementValue", "inputBaseN", "insert", "int",
  "invoke", "isArray", "isBinary", "isBoolean", "isClosure", "isCustomFunction",
  "isDate", "isDefined", "isEmpty", "isInstanceOf", "isJSON", "isNull",
  "isNumeric", "isObject", "isQuery", "isSimpleValue", "isStruct", "isValid",
  "isXML", "javaCast", "lCase", "left", "len", "listAppend", "listChangeDelims",
  "listContains", "listContainsNoCase", "listDeleteAt", "listEach",
  "listFilter", "listFind", "listFindNoCase", "listFirst", "listGetAt",
  "listInsertAt", "listLast", "listLen", "listMap", "listPrepend",
  "listReduce", "listRest", "listSetAt", "listSort", "listToArray",
  "listValueCount", "log", "log10", "lsDateFormat", "lsNumberFormat",
  "lsParseDateTime", "lsTimeFormat", "lTrim", "max", "mid", "min", "minute",
  "month", "now", "numberFormat", "parameterExists", "parseDateTime",
  "parseNumber", "pi", "precisionEvaluate", "queryAddColumn", "queryAddRow",
  "queryColumnData", "queryExecute", "queryFilter", "queryGetCell", "queryMap",
  "queryNew", "queryReduce", "queryRecordCount", "querySetCell",
  "quotedValueList", "rand", "randomize", "randRange", "reEscape", "reFind",
  "reFindNoCase", "reMatch", "reMatchNoCase", "removeChars", "repeatString",
  "replace", "replaceList", "replaceListNoCase", "replaceNoCase", "reReplace",
  "reReplaceNoCase", "reverse", "right", "round", "rTrim", "second",
  "serializeJSON", "setVariable", "sgn", "sin", "sleep", "spanExcluding",
  "spanIncluding", "sqr", "sqrt", "stringEach", "stringFilter", "stringLen",
  "stringMap", "stringReduce", "stripCR", "structAppend", "structClear",
  "structCopy", "structCount", "structDelete", "structEach", "structFilter",
  "structFind", "structFindKey", "structFindValue", "structGet",
  "structInsert", "structIsEmpty", "structKeyArray", "structKeyExists",
  "structKeyList", "structMap", "structNew", "structReduce", "structSort",
  "structUpdate", "tan", "timeFormat", "toBase64", "toBinary", "toString",
  "trim", "uCase", "urlDecode", "urlEncodedFormat", "val", "valueList",
  "writeDump", "writeLog", "writeOutput", "xmlFormat", "xmlParse", "xmlSearch",
  "xmlTransform", "year",
];

const KEYWORDS = [
  "abort", "abstract", "break", "case", "catch", "component", "continue",
  "default", "do", "else", "elseif", "exit", "extends", "final", "finally",
  "for", "function", "if", "implements", "import", "in", "include",
  "interface", "lock", "new", "package", "param", "private", "property",
  "public", "remote", "required", "rethrow", "return", "savecontent",
  "static", "switch", "thread", "throw", "transaction", "try", "var", "while",
];

// CFML spells most comparisons and logic as words: `a eq b`, `not done`.
const WORD_OPERATORS = [
  "and", "contains", "ct", "eq", "eqv", "ge", "gt", "gte", "imp", "is", "le",
  "lt", "lte", "mod", "nct", "neq", "not", "or", "xor",
];

const LITERALS = ["true", "false", "null"];

const SCOPES = [
  "application", "arguments", "attributes", "caller", "cgi", "client",
  "cookie", "form", "local", "request", "server", "session", "super", "this",
  "thistag", "url", "variables",
];

const TYPES = [
  "any", "array", "binary", "boolean", "date", "guid", "numeric", "query",
  "string", "struct", "uuid", "variableName", "void", "xml",
];

// Tags whose contents are script expressions, as in `<cfif x gt 1>`.
const SCRIPT_TAGS = ["cfif", "cfelseif", "cfset", "cfreturn"];

const either = (...words: string[]) => `(?:${words.join("|")})`;

export default function (hljs: HLJSApi): Language {
  const KEYWORD_MAP = {
    $pattern: /[a-zA-Z_$][\w$]*/,
    keyword: [
      ...KEYWORDS.filter((k) => k !== "component"),
      ...WORD_OPERATORS,
      "component|10",
    ],
    literal: LITERALS,
    "variable.language": SCOPES,
  };

  // Words that a call such as `if (` or `not (` must not be mistaken for.
  const NOT_A_CALL = either(...KEYWORDS, ...WORD_OPERATORS, ...LITERALS);

  const CF_COMMENT: Mode = hljs.COMMENT("<!---", "--->", { relevance: 10 });
  CF_COMMENT.contains!.push("self");

  const DOC_COMMENT = hljs.COMMENT(/\/\*\*/, /\*\//, {
    relevance: 0,
    contains: [{ scope: "doctag", match: /\B@[a-zA-Z_][\w.]*\w|\B@\w/ }],
  });

  const NUMBER: Mode = {
    scope: "number",
    relevance: 0,
    match: /\b0x[0-9a-f]+\b|(?:\b\d+(?:\.\d*)?|\B\.\d+)(?:e[-+]?\d+)?\b/,
  };

  // `#expression#` inside a string or a `<cfoutput>` block.
  const HASH_EXPRESSION: Mode = {
    scope: "subst",
    begin: /#/,
    end: /#/,
    keywords: KEYWORD_MAP,
    contains: [],
  };

  const HASH_ESCAPE: Mode = { scope: "char.escape", match: /##/ };

  // A quote is escaped by doubling it, and `##` is a literal `#`.
  // Backslashes have no special meaning in CFML strings.
  const string = (quote: string): Mode => ({
    scope: "string",
    begin: quote,
    end: quote,
    contains: [
      { scope: "char.escape", match: quote + quote },
      HASH_ESCAPE,
      HASH_EXPRESSION,
    ],
  });
  const STRINGS = [string('"'), string("'")];

  const ATTRIBUTE: Mode = {
    scope: "attr",
    match: /[a-zA-Z_][\w:.-]*(?=\s*=)/,
    relevance: 0,
  };

  const TYPE: Mode = {
    scope: "type",
    match: new RegExp(`\\b${either(...TYPES)}\\b(?=\\s+[a-zA-Z_$])`),
  };

  const EXPRESSION: Mode[] = [
    CF_COMMENT,
    DOC_COMMENT,
    hljs.C_BLOCK_COMMENT_MODE,
    hljs.C_LINE_COMMENT_MODE,
    ...STRINGS,
    HASH_EXPRESSION,
    NUMBER,
    {
      scope: "keyword",
      match:
        /\b(?:does\s+not\s+contain|(?:greater|less)\s+than(?:\s+or\s+equal\s+to)?|not\s+equal(?:\s+to)?|equal\s+to)\b/,
    },
    // `function name(`, but not an anonymous `function (`.
    {
      match: [/function/, /\s+/, IDENT],
      scope: { 1: "keyword", 3: "title.function" },
    },
    {
      match: [/new/, /\s+/, /[a-zA-Z_$][\w$.]*/],
      scope: { 1: "keyword", 3: "title.class" },
    },
    TYPE,
    {
      match: [/\./, IDENT, /(?=\s*\()/],
      scope: { 2: "title.function.invoke" },
    },
    {
      match: [/\./, IDENT],
      scope: { 2: "property" },
    },
    {
      scope: "built_in",
      match: new RegExp(`\\b${either(...BUILT_INS)}(?=\\s*\\()`),
    },
    // Tags written as script calls, as in `cfloop(index="i" from="1" to="3")`.
    { scope: "built_in", match: /\bcf[a-z]+(?=\s*\()/ },
    {
      scope: "title.function.invoke",
      relevance: 0,
      match: new RegExp(`\\b(?!${NOT_A_CALL}\\b)[a-zA-Z_$][\\w$]*(?=\\s*\\()`),
    },
  ];
  HASH_EXPRESSION.contains = EXPRESSION.filter((m) => m !== HASH_EXPRESSION);

  // `component extends="Base" accessors="true" {`
  const COMPONENT: Mode = {
    begin: /\b(?:(?:abstract|final)\s+)?(?:component|interface)\b/,
    end: /(?=\{)/,
    keywords: { keyword: "abstract final component interface extends implements" },
    relevance: 10,
    contains: [ATTRIBUTE, ...STRINGS, CF_COMMENT, hljs.C_BLOCK_COMMENT_MODE],
  };

  // `property name="x" type="numeric";` or `property numeric x;`
  const PROPERTY: Mode = {
    begin: /\bproperty\b(?=\s+[a-zA-Z_$])/,
    end: /(?=[;{])|$/,
    keywords: { keyword: "property" },
    contains: [ATTRIBUTE, ...STRINGS, TYPE],
  };

  const SCRIPT: Mode[] = [COMPONENT, PROPERTY, ...EXPRESSION];

  // ---- Tag syntax ----

  const TAG_STRING = (quote: string): Mode => ({
    scope: "string",
    begin: quote,
    end: quote,
  });

  const CF_TAG_ATTRIBUTES: Mode[] = [CF_COMMENT, ATTRIBUTE, ...STRINGS];

  const tagName = (name: RegExp, starts?: Mode): Mode => ({
    scope: "name",
    match: name,
    starts,
  });

  const SCRIPT_TAG: Mode = {
    scope: "tag",
    begin: new RegExp(`<(?=${either(...SCRIPT_TAGS)}\\b)`),
    end: /\/?>/,
    relevance: 10,
    contains: [
      tagName(new RegExp(either(...SCRIPT_TAGS)), {
        endsWithParent: true,
        keywords: KEYWORD_MAP,
        contains: EXPRESSION,
      }),
    ],
  };

  const blockTag = (name: string, contents: Mode): Mode => ({
    scope: "tag",
    begin: new RegExp(`<(?=${name}\\b)`),
    end: />/,
    relevance: 10,
    contains: [
      tagName(new RegExp(name), {
        endsWithParent: true,
        contains: CF_TAG_ATTRIBUTES,
      }),
    ],
    starts: {
      end: new RegExp(`(?=</${name}\\s*>)`),
      ...contents,
    },
  });

  const TAG_CONTENTS: Mode[] = [];

  const CFSCRIPT = blockTag("cfscript", {
    keywords: KEYWORD_MAP,
    contains: SCRIPT,
  });

  const CFOUTPUT = blockTag("cfoutput", { contains: [] });

  const CF_TAG: Mode = {
    scope: "tag",
    begin: /<(?=cf)/,
    end: /\/?>/,
    relevance: 10,
    contains: [
      tagName(/cf[\w:]*/, { endsWithParent: true, contains: CF_TAG_ATTRIBUTES }),
    ],
  };

  const HTML_TAG: Mode = {
    scope: "tag",
    begin: /<\/?(?!cf)(?=[a-z][\w:-]*(?:\s|\/?>))/,
    end: /\/?>/,
    contains: [
      tagName(/[a-z][\w:-]*/, {
        endsWithParent: true,
        contains: [
          CF_COMMENT,
          ATTRIBUTE,
          TAG_STRING('"'),
          TAG_STRING("'"),
        ],
      }),
    ],
  };

  const closingTag = (begin: RegExp): Mode => ({
    scope: "tag",
    begin,
    end: />/,
    contains: [tagName(/cf[\w:]*/)],
  });

  // Inside a `<cfoutput>` block, `</cfoutput>` must end the block, so the
  // block's contents leave it out.
  const CLOSING_CF_TAG = closingTag(/<\/(?=cf)(?!cfoutput\b)/);
  const CLOSING_CFOUTPUT = closingTag(/<\/(?=cfoutput\b)/);

  TAG_CONTENTS.push(
    CF_COMMENT,
    hljs.COMMENT("<!--", "-->", { relevance: 0 }),
    CFSCRIPT,
    CFOUTPUT,
    SCRIPT_TAG,
    CLOSING_CF_TAG,
    CF_TAG,
    HTML_TAG,
  );
  CFOUTPUT.starts!.contains = [HASH_ESCAPE, HASH_EXPRESSION, ...TAG_CONTENTS];

  // A file is in tag syntax when its first code, after any `<!--- --->`
  // comments, is a tag. Everything else is script syntax.
  const isTagDocument = (code: string) =>
    /^</.test(code.replace(/^(?:\s|<!---[\s\S]*?--->)*/, ""));

  const TAG_DOCUMENT: Mode = {
    begin: /^(?=\s*<)/,
    end: /(?!)/,
    contains: [...TAG_CONTENTS, CLOSING_CFOUTPUT],
    "on:begin": (match, response) => {
      if (match.index !== 0 || !isTagDocument(match.input)) {
        response.ignoreMatch();
      }
    },
  };

  return {
    name: "CFML",
    aliases: ["cfc", "cfm", "coldfusion"],
    case_insensitive: true,
    keywords: KEYWORD_MAP,
    // The tag document must come first. If it doesn't apply, highlight.js
    // tries the script rules at the same position.
    contains: [TAG_DOCUMENT, ...SCRIPT],
  };
}
