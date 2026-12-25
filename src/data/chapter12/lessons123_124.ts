import type { ChapterLesson } from '../../types/notes';

export const LESSONS_123_124: Record<string, ChapterLesson> = {
  'ch-123-apt-spi': {
    chapterId: 'ch-123-apt-spi',
    summary:
      'Shift work from slow runtime reflection to compile time with javax.annotation.processing.Processor (used by MapStruct, Immutables, Dagger) — and build zero-coupling plugin architectures with ServiceLoader SPI.',
    readTime: '11 min read',
    javaVersions: 'Java 6–25',
    blocks: [
      { type: 'heading', id: 'apt-lifecycle', text: 'javac Annotation Processor (APT) multi-round lifecycle' },
      {
        type: 'paragraph',
        text: 'A compile-time **`Processor`** (extending `AbstractProcessor`) runs inside `javac` in **multiple rounds**. In each round, it receives annotated `Element`s via `process(Set<? extends TypeElement>, RoundEnvironment)`, emits new `.java` source files via **`Filer`**, or reports compile errors via **`Messager`**. If Round 1 generates new annotated sources, `javac` runs Round 2 — continuing until no new files are generated, followed by one final cleanup round where **`roundEnv.processingOver() == true`**. Register processors in `META-INF/services/javax.annotation.processing.Processor` and invoke via `javac -processor ...` (**JDK 23+** disables implicit classpath annotation processing unless `-proc:full` or `-processor` is passed!).',
      },
      { type: 'heading', id: 'apt-vs-reflection', text: 'Compile-time APT vs runtime reflection' },
      {
        type: 'table',
        headers: ['Aspect', 'Compile-time APT (MapStruct, Dagger)', 'Runtime Reflection (Spring, Jackson default)'],
        rows: [
          ['Runtime startup & speed', '**Zero overhead** (generates plain Java bytecode!)', 'Slower startup, classpath scanning & reflection'],
          ['Error feedback', '**Immediate compile-time error** (`Messager`)', 'Often discovered only at startup or first request'],
          ['Native Image (GraalVM)', 'Works effortlessly out of the box', 'Requires explicit reflection metadata configs'],
          ['Flexibility', 'Cannot inspect dynamic runtime config', 'Full dynamic extensibility'],
        ],
      },
      {
        type: 'code',
        title: 'MinimalProcessor.java',
        language: 'java',
        code: `import java.util.Set;
import javax.annotation.processing.AbstractProcessor;
import javax.annotation.processing.RoundEnvironment;
import javax.annotation.processing.SupportedAnnotationTypes;
import javax.annotation.processing.SupportedSourceVersion;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.Element;
import javax.lang.model.element.TypeElement;
import javax.tools.Diagnostic;

@SupportedAnnotationTypes("com.example.GenerateBuilder")
@SupportedSourceVersion(SourceVersion.RELEASE_25)
public class MinimalProcessor extends AbstractProcessor {
    @Override
    public boolean process(Set<? extends TypeElement> annotations, RoundEnvironment roundEnv) {
        if (roundEnv.processingOver()) return false;
        for (TypeElement ann : annotations) {
            for (Element el : roundEnv.getElementsAnnotatedWith(ann)) {
                processingEnv.getMessager().printMessage(
                    Diagnostic.Kind.NOTE, "Processing " + el.getSimpleName(), el
                );
            }
        }
        return true; // claim annotation so later processors skip it
    }
}`,
      },
      { type: 'heading', id: 'serviceloader-demo', text: 'Plugin discovery with ServiceLoader (SPI)' },
      {
        type: 'code',
        title: 'ServiceLoaderSpiDemo.java',
        language: 'java',
        code: `import java.nio.charset.Charset;
import java.util.ServiceLoader;

public class ServiceLoaderSpiDemo {
    public static void main(String[] args) {
        // Real JDK SPI usage: ServiceLoader discovers CharsetProviders, JDBC Drivers, Processors, etc.
        // For custom SPI:
        //   1. Define interface com.example.GreetingService
        //   2. Classic classpath: META-INF/services/com.example.GreetingService
        //   3. JPMS module-info.java: uses GreetingService; / provides GreetingService with Impl;
        ServiceLoader<java.nio.charset.spi.CharsetProvider> loader =
            ServiceLoader.load(java.nio.charset.spi.CharsetProvider.class);

        long providers = loader.stream().count(); // Java 9+ lazy Provider<S> stream!
        System.out.println("Loaded CharsetProviders=" + providers
            + " | default=" + Charset.defaultCharset());
    }
}`,
      },
      { type: 'heading', id: 'jpms-spi-registration', text: 'SPI registration: Classpath vs JPMS modules' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Use ServiceLoader.stream() (Java 9+) to filter providers BEFORE instantiating them!',
        body: 'In classic classpath apps, list provider class names in **`META-INF/services/<fqcn>`**. In **JPMS modules** (Java 9+), declare **`uses MySpi;`** on the consumer and **`provides MySpi with MyImpl;`** on the provider! Java 9+ `loader.stream()` yields lazy `ServiceLoader.Provider<S>` handles so you can inspect `p.type()` (or annotations) without instantiating unused plugins.',
      },
      {
        type: 'qa',
        title: 'Self-check: APT & ServiceLoader SPI',
        items: [
          {
            question: 'Why does javac invoke an annotation processor in multiple rounds?',
            answer: 'Because a processor can generate brand-new .java source files in Round 1 that themselves contain annotations requiring processing in Round 2. Rounds continue until no new sources are emitted.',
          },
          {
            question: 'How does an annotation processor emit a compiler error message without throwing an uncaught exception?',
            answer: 'By calling processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR, "message", element).',
          },
          {
            question: 'Where do you register implementations for ServiceLoader on the classic classpath vs JPMS?',
            answer: 'Classpath: META-INF/services/<fully-qualified-interface-name>. JPMS: "provides <Interface> with <Impl>;" in the provider’s module-info.java and "uses <Interface>;" in the consumer’s.',
          },
          {
            question: 'Why is ServiceLoader.stream() (Java 9+) better than iterating ServiceLoader directly?',
            answer: 'stream() exposes lazy Provider<S> objects, letting you inspect provider types or filter before actually instantiating plugin classes.',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'APT (`AbstractProcessor`) runs in rounds inside `javac` using `Filer` (code gen) and `Messager` (errors).',
          'Prefer compile-time APT (MapStruct/Dagger) over runtime reflection for zero startup/GraalVM overhead.',
          '`ServiceLoader` powers decoupled plugins via `META-INF/services/*` or JPMS `uses`/`provides`.',
        ],
      },
    ],
  },

  'ch-124-dynamic-proxies': {
    chapterId: 'ch-124-dynamic-proxies',
    summary:
      'Generate wrapper classes on the fly with JDK Dynamic Proxies (Proxy + InvocationHandler), understand why concrete classes need ByteBuddy/CGLIB subclassing, and meet the official JDK Class-File API (finalized Java 24, JEP 484).',
    readTime: '12 min read',
    javaVersions: 'Java 1.3–25',
    blocks: [
      { type: 'heading', id: 'proxy-vs-handles', text: 'Choosing between Proxy, ByteBuddy, MethodHandle & Class-File API' },
      {
        type: 'diagram',
        variant: 'proxy-vs-handles-matrix',
        title: 'Interactive Metaprogramming Strategy Picker',
        caption: 'Compare speed, scope, and ideal use cases across Reflection, Proxy, MethodHandle/VarHandle, and Class-File API.',
      },
      { type: 'heading', id: 'jdk-proxy-demo', text: 'JDK Dynamic Proxy with InvocationHandler' },
      {
        type: 'code',
        title: 'DynamicProxyDemo.java',
        language: 'java',
        code: `import java.lang.reflect.Proxy;

public class DynamicProxyDemo {
    interface Greeter {
        String hello(String name);
    }

    public static void main(String[] args) {
        Greeter real = name -> "Hello, " + name;

        Greeter proxy = (Greeter) Proxy.newProxyInstance(
            Greeter.class.getClassLoader(),
            new Class<?>[] { Greeter.class },
            (p, method, params) -> {
                System.out.println("BEFORE " + method.getName());
                return method.invoke(real, params);
            }
        );

        System.out.println(proxy.hello("Java")); // BEFORE hello -> Hello, Java
    }
}`,
      },
      { type: 'heading', id: 'interface-vs-subclass', text: 'JDK Proxy vs ByteBuddy / CGLIB subclass proxies' },
      {
        type: 'table',
        headers: ['Approach', 'Can proxy concrete classes?', 'Key limitation / status'],
        rows: [
          ['**JDK `java.lang.reflect.Proxy`**', '**NO** — interfaces only!', 'Zero external dependencies; generated class already extends `java.lang.reflect.Proxy`'],
          ['**ByteBuddy** (modern standard)', '**Yes** (generates subclasses)', 'Used by Mockito, Hibernate, Spring; cannot override **`final` classes or `final` methods**!'],
          ['**CGLIB** (legacy)', 'Yes (deprecated/unmaintained)', 'Struggles on Java 17+ strong encapsulation — migrate to ByteBuddy'],
          ['**JDK Class-File API** (`java.lang.classfile`)', 'Full `.class` generation & transform', 'Finalized **Java 24 (JEP 484)**! Immutable, type-safe official replacement for shaded ASM'],
        ],
      },
      {
        type: 'code',
        title: 'ClassFileApiDemo.java',
        language: 'java',
        code: `import java.lang.classfile.ClassFile;
import java.lang.constant.ClassDesc;
import java.lang.constant.MethodTypeDesc;

public class ClassFileApiDemo {
    public static void main(String[] args) {
        // Java 24+ (JEP 484): official built-in bytecode generation & transformation API!
        byte[] bytes = ClassFile.of().build(ClassDesc.of("demo.Generated"), cb ->
            cb.withMethodBody("answer", MethodTypeDesc.ofDescriptor("()I"),
                ClassFile.ACC_PUBLIC | ClassFile.ACC_STATIC,
                code -> code.bipush(42).ireturn())
        );
        var model = ClassFile.of().parse(bytes);
        System.out.println("Built " + model.thisClass().asInternalName()
            + " (" + bytes.length + " bytes, methods=" + model.methods().size() + ")");
    }
}`,
      },
      { type: 'heading', id: 'self-invocation-gotcha', text: 'The Spring/AOP self-invocation, Object methods & exception traps' },
      {
        type: 'callout',
        variant: 'gotcha',
        title: 'Self-invocation, equals/hashCode/toString & InvocationTargetException!',
        body: 'When a proxied bean calls `this.otherMethod()` internally, the call stays inside the target object and **completely bypasses the proxy’s `InvocationHandler`** (classic Spring `@Transactional`/`@Cacheable` bug!). Note also that `equals`, `hashCode`, and `toString` route through `InvocationHandler.invoke()`, and `method.invoke()` wraps target exceptions in **`InvocationTargetException`** (unwrap `ex.getCause()`, else checked exceptions surface as `UndeclaredThrowableException`). In **Java 16+**, use **`InvocationHandler.invokeDefault(proxy, method, args)`** for interface `default` methods!',
      },
      {
        type: 'qa',
        title: 'Self-check: Dynamic proxies, ByteBuddy & Class-File API',
        items: [
          {
            question: 'Why can JDK Proxy.newProxyInstance() only proxy interfaces and not concrete classes?',
            answer: 'Because every generated proxy class implicitly extends java.lang.reflect.Proxy, and Java does not support multiple class inheritance.',
          },
          {
            question: 'Why can neither ByteBuddy nor CGLIB intercept final methods on a subclass proxy?',
            answer: 'Subclass proxies work by overriding methods in a generated child class; Java forbids overriding final methods or extending final classes.',
          },
          {
            question: 'What is the JDK Class-File API (Java 24, JEP 484)?',
            answer: 'The standard built-in API (java.lang.classfile) for parsing, generating, and transforming Java .class bytecode directly — removing the need for frameworks/agents to bundle ASM.',
          },
          {
            question: 'How do you invoke an interface default method inside an InvocationHandler on Java 16+?',
            answer: 'Call InvocationHandler.invokeDefault(proxy, method, args).',
          },
        ],
      },
      { type: 'subheading', text: 'Quick revision summary' },
      {
        type: 'list',
        items: [
          'JDK `Proxy` handles **interfaces only**; **ByteBuddy** handles concrete non-`final` classes.',
          'Watch the **self-invocation trap** (`this.foo()` bypasses proxy interceptors!).',
          '**Class-File API** (`java.lang.classfile`, final **Java 24, JEP 484**) is the official JDK bytecode API.',
        ],
      },
    ],
  },
};
