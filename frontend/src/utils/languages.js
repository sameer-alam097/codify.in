// Single source of truth for which languages the code editor/execution
// supports across the app (problem editor, exam room, contest rooms,
// settings). Keep this in sync with the `getCompilerId` map in
// ExecutionController.java on the backend — the `name` here is exactly
// what gets sent as `language` in execution/submission requests.
export const LANGUAGES = ['Java', 'Python', 'C++', 'C', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'TypeScript']

export function getStarterCode(language, className) {
  switch (language) {
    case 'Java':
      return `import java.util.Scanner;\n\npublic class ${className} {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}`
    case 'Python':
      return 'import sys\n\n# Read input using input() or sys.stdin\n\n'
    case 'C++':
      return '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}'
    case 'C':
      return '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}'
    case 'C#':
      return 'using System;\n\nclass Program {\n    static void Main() {\n        \n    }\n}'
    case 'Go':
      return 'package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n)\n\nfunc main() {\n\treader := bufio.NewReader(os.Stdin)\n\t_ = reader\n\tfmt.Println()\n}'
    case 'Rust':
      return 'use std::io;\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_line(&mut input).unwrap();\n    \n}'
    case 'PHP':
      return "<?php\n\n$line = trim(fgets(STDIN));\n\n"
    case 'Ruby':
      return "line = gets.chomp\n\n"
    case 'TypeScript':
      return 'const line: string = (await new Response(Deno.stdin.readable).text()).trim();\n\n'
    default:
      return ''
  }
}

export function getMonacoLanguage(language) {
  switch (language) {
    case 'Java': return 'java'
    case 'Python': return 'python'
    case 'C++': return 'cpp'
    case 'C': return 'c'
    case 'C#': return 'csharp'
    case 'Go': return 'go'
    case 'Rust': return 'rust'
    case 'PHP': return 'php'
    case 'Ruby': return 'ruby'
    case 'TypeScript': return 'typescript'
    default: return 'plaintext'
  }
}
