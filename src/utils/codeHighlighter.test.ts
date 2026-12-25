import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenizeCode } from './codeHighlighter';

test('tokenizeCode preserves exact source text and classifies Java tokens accurately', () => {
  const sample = `// Header comment
public class Demo {
    private static final int MAX_SIZE = 0x2A;
    String greeting = "hello world";
    void run() {
        System.out.println(greeting);
    }
}`;

  const tokens = tokenizeCode(sample, 'java');
  const rebuilt = tokens.map((t) => t.value).join('');
  assert.equal(rebuilt, sample);

  assert.ok(tokens.some((t) => t.type === 'comment' && t.value.includes('Header comment')));
  assert.ok(tokens.some((t) => t.type === 'keyword' && t.value === 'public'));
  assert.ok(tokens.some((t) => t.type === 'keyword' && t.value === 'class'));
  assert.ok(tokens.some((t) => t.type === 'type' && t.value === 'String'));
  assert.ok(tokens.some((t) => t.type === 'string' && t.value === '"hello world"'));
  assert.ok(tokens.some((t) => t.type === 'number' && t.value === '0x2A'));
  assert.ok(tokens.some((t) => t.type === 'method' && t.value === 'println'));
});

test('tokenizeCode handles bash commands, flags, env vars, and comments cleanly', () => {
  const bash = `# Compile and run
javac --release 21 -d out $JAVA_HOME/src/App.java
java -cp out com.example.App`;

  const tokens = tokenizeCode(bash, 'bash');
  assert.equal(tokens.map((t) => t.value).join(''), bash);
  assert.ok(tokens.some((t) => t.type === 'comment' && t.value.startsWith('#')));
  assert.ok(tokens.some((t) => t.type === 'keyword' && t.value === 'javac'));
  assert.ok(tokens.some((t) => t.type === 'operator' && t.value === '--release'));
});
