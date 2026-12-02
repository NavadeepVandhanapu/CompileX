import React, { useState } from 'react'
import {
  Terminal,
  Code2,
  ShieldCheck,
  Sparkles,
  GitCommit,
  FolderGit2,
  ArrowRight,
  Play,
  CheckCircle2,
  Layers,
  LogIn,
  UserPlus,
  Laptop,
  Network
} from 'lucide-react'
import type { User } from '../../types'

interface LandingPageProps {
  user: User | null
  onNavigate: (route: string) => void
  onLogout?: () => void
}

export const LandingPage: React.FC<LandingPageProps> = ({ user, onNavigate, onLogout }) => {
  const [activeLangTab, setActiveLangTab] = useState<'java' | 'python' | 'cpp'>('java')

  const codeSnippets: Record<
    'java' | 'python' | 'cpp',
    {
      filename: string
      langName: string
      lines: Array<{ num: number; text: string; highlight?: boolean }>
      stdout: string
      time: string
      memory: string
    }
  > = {
    java: {
      filename: 'Main.java',
      langName: 'Java 21',
      lines: [
        { num: 1, text: 'public class Main {' },
        { num: 2, text: '    public static void main(String[] args) {' },
        { num: 3, text: '        int[] arr = { 64, 34, 25, 12, 22, 11, 90 };' },
        { num: 4, text: '        System.out.println("CloudCompile: Sandboxed OpenJDK 21");' },
        { num: 5, text: '        System.out.printf("Array length: %d\\n", arr.length);', highlight: true },
        { num: 6, text: '    }' },
        { num: 7, text: '}' }
      ],
      stdout: 'CloudCompile: Sandboxed OpenJDK 21\nArray length: 7\n\n[Process completed · Exit code 0]',
      time: '0.42s',
      memory: '28.4 MB'
    },
    python: {
      filename: 'main.py',
      langName: 'Python 3.12',
      lines: [
        { num: 1, text: 'def quick_sort(arr):' },
        { num: 2, text: '    if len(arr) <= 1: return arr' },
        { num: 3, text: '    pivot = arr[len(arr) // 2]' },
        { num: 4, text: '    left = [x for x in arr if x < pivot]' },
        { num: 5, text: '    right = [x for x in arr if x > pivot]', highlight: true },
        { num: 6, text: '    return quick_sort(left) + [pivot] + quick_sort(right)' },
        { num: 7, text: 'print("Sorted:", quick_sort([38, 27, 43, 3, 9, 82]))' }
      ],
      stdout: 'Sorted: [3, 9, 27, 38, 43, 82]\n\n[Process completed · Exit code 0]',
      time: '0.18s',
      memory: '14.2 MB'
    },
    cpp: {
      filename: 'main.cpp',
      langName: 'C++17',
      lines: [
        { num: 1, text: '#include <iostream>' },
        { num: 2, text: '#include <vector>' },
        { num: 3, text: '#include <numeric>' },
        { num: 4, text: 'int main() {' },
        { num: 5, text: '    std::vector<int> v = {10, 20, 30, 40, 50};' },
        { num: 6, text: '    int sum = std::accumulate(v.begin(), v.end(), 0);', highlight: true },
        { num: 7, text: '    std::cout << "Sum: " << sum << std::endl; return 0; }' }
      ],
      stdout: 'Sum: 150\n\n[Process completed · Exit code 0]',
      time: '0.24s',
      memory: '8.6 MB'
    }
  }

  const features = [
    {
      icon: Code2,
      title: 'Online Code Compiler',
      tag: 'Multi-Language',
      description: 'Write, compile, and execute code in Java 21, Python 3.12, C, and C++ with custom standard I/O and direct compiler diagnostics.'
    },
    {
      icon: ShieldCheck,
      title: 'Secure Container Sandboxing',
      tag: 'Docker Isolated',
      description: 'Programs run in disposable, non-root Linux containers with strictly bound CPU, memory, process limits, and network isolation.'
    },
    {
      icon: Layers,
      title: 'DSA Visualizer',
      tag: 'Interactive Learning',
      description: 'Inspect algorithms through live interactive state representations for sorting, searching, linked lists, and tree traversals.'
    },
    {
      icon: GitCommit,
      title: 'Execution Tracing',
      tag: 'Step Debugger',
      description: 'Step through program statements backwards and forwards with live stack frame inspection and active variable scopes.'
    },
    {
      icon: Sparkles,
      title: 'Groq AI Code Explainer',
      tag: 'Fast Inference',
      description: 'Hosted Groq LLM assistance for syntax errors, runtime diagnostics, algorithmic complexity, and optimization hints.'
    },
    {
      icon: FolderGit2,
      title: 'Saved Programs & History',
      tag: 'Cloud Sync',
      description: 'Sign in to persist your code snippets, review timestamped execution logs, and retrieve previous submissions from any browser.'
    }
  ]

  const architectureFlow = [
    {
      step: '01',
      title: 'Frontend Workspace',
      tech: 'React 19 · TypeScript · Monaco',
      description: 'User enters source code, custom stdin, and chooses target language.'
    },
    {
      step: '02',
      title: 'Spring Boot Gateway',
      tech: 'Spring Boot 3.4 · Security',
      description: 'Validates payload, enforces rate limits, and persists submission record.'
    },
    {
      step: '03',
      title: 'RabbitMQ Broker',
      tech: 'AMQP 0-9-1 Queue',
      description: 'Queues jobs asynchronously to prevent server overload under peak traffic.'
    },
    {
      step: '04',
      title: 'Docker Sandbox',
      tech: 'Linux Containers · Non-root',
      description: 'Executes untrusted code within constrained CPU, memory, and timeout bounds.'
    },
    {
      step: '05',
      title: 'Telemetry & AI',
      tech: 'PostgreSQL · Groq API',
      description: 'Streams stdout/stderr back, records telemetry, and triggers AI analysis.'
    }
  ]

  return (
    <div className="min-h-screen w-full bg-[#0D1117] text-[#E8EDF4] font-sans overflow-x-hidden selection:bg-[#4C8DFF]/30 selection:text-[#E8EDF4]">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-[#111820]/95 backdrop-blur-md border-b border-[#2A3644] px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 text-[#E8EDF4] hover:text-white cursor-pointer group"
          >
            <div className="w-6 h-6 rounded bg-[#161D26] border border-[#2A3644] flex items-center justify-center text-[#4C8DFF]">
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <span className="text-sm font-semibold tracking-tight">CloudCompile</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#161D26] text-[#A4B0C0] border border-[#2A3644] hidden sm:inline-block">
              Workspace v1.0
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-xs text-[#A4B0C0]">
            <a href="#preview" className="hover:text-[#E8EDF4] transition-colors">
              Workspace
            </a>
            <a href="#features" className="hover:text-[#E8EDF4] transition-colors">
              Features
            </a>
            <a href="#architecture" className="hover:text-[#E8EDF4] transition-colors">
              Architecture
            </a>
            <button
              onClick={() => onNavigate('/ide')}
              className="hover:text-[#E8EDF4] transition-colors cursor-pointer flex items-center gap-1"
            >
              <Code2 className="w-3.5 h-3.5 text-[#4C8DFF]" />
              <span>Code Studio</span>
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs text-[#E8EDF4] bg-[#161D26] border border-[#2A3644] px-2.5 py-1 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]"></span>
                <span className="font-mono text-xs">{user.username}</span>
              </div>
              <button
                onClick={() => onNavigate('/ide')}
                className="bg-[#4C8DFF] hover:bg-[#3B7BE8] text-white text-xs font-medium px-3.5 py-1.5 rounded transition-colors cursor-pointer"
              >
                Open Studio
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="text-xs text-[#A4B0C0] hover:text-[#F85149] px-2 py-1.5 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('/login')}
                className="text-xs text-[#A4B0C0] hover:text-[#E8EDF4] px-3 py-1.5 rounded hover:bg-[#161D26] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#A4B0C0]" />
                <span>Sign In</span>
              </button>
              <button
                onClick={() => onNavigate('/signup')}
                className="bg-[#4C8DFF] hover:bg-[#3B7BE8] text-white text-xs font-medium px-3.5 py-1.5 rounded transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-14 px-6 max-w-6xl mx-auto bg-tech-grid">
        <div className="flex flex-col items-start text-left max-w-3xl">
          {/* Technical Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-[#2A3644] bg-[#111820] text-[#A4B0C0] text-xs font-mono mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#43B8A5]"></span>
            <span className="text-[#43B8A5] font-semibold">Online Coding & DSA Lab</span>
            <span className="text-[#2A3644]">|</span>
            <span className="text-[#A4B0C0]">Docker Sandbox · Java · Python · C++</span>
          </div>

          {/* Headline - Contains Write Code. See It Run. Understand Why. for Test Compatibility */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#E8EDF4] leading-[1.18] mb-4">
            Write Code. See It Run. Understand Why.
          </h1>

          <p className="text-base sm:text-lg text-[#A4B0C0] leading-relaxed mb-6 max-w-2xl font-normal">
            An online coding workspace to compile programs, explore data structures and algorithms,
            trace execution step-by-step, and understand your code with AI-powered explanations.
          </p>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <button
              onClick={() => onNavigate('/ide')}
              className="bg-[#4C8DFF] hover:bg-[#3B7BE8] active:bg-[#2C6CE0] text-white font-medium px-5 py-2.5 rounded text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-none"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Coding Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href="#preview"
              className="bg-[#161D26] hover:bg-[#1C2632] text-[#E8EDF4] border border-[#2A3644] font-medium px-4 py-2.5 rounded text-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <span>Explore Workspace</span>
            </a>
            <a
              href="#architecture"
              className="bg-[#161D26] hover:bg-[#1C2632] text-[#A4B0C0] hover:text-[#E8EDF4] border border-[#2A3644] font-medium px-4 py-2.5 rounded text-xs transition-colors flex items-center gap-2 cursor-pointer font-mono"
            >
              <span>Architecture</span>
            </a>
          </div>

          {/* Verified Environment Metadata Row */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-mono text-[#A4B0C0] pt-2 border-t border-[#2A3644]/60">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]"></span>
              <span>OpenJDK 21.0.4</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]"></span>
              <span>Python 3.12.3</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3FB950]"></span>
              <span>GCC 13.2 / C++17</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#43B8A5]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Isolated Docker Sandbox</span>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Centerpiece: Product Preview */}
      <section id="preview" className="py-10 px-6 max-w-6xl mx-auto border-t border-[#2A3644]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Laptop className="w-4 h-4 text-[#4C8DFF]" />
            <h2 className="text-sm font-semibold tracking-tight text-[#E8EDF4] uppercase font-mono">
              Live Workspace Preview
            </h2>
          </div>
          <span className="text-xs font-mono text-[#A4B0C0]">Interactive Sandbox Environment</span>
        </div>

        {/* Outer IDE Window Container */}
        <div className="rounded-lg bg-[#111820] border border-[#2A3644] overflow-hidden shadow-2xl">
          {/* Top Window Bar */}
          <div className="h-10 bg-[#161D26] border-b border-[#2A3644] px-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2A3644] inline-block"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#2A3644] inline-block"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#2A3644] inline-block"></span>
              </div>
              <div className="flex items-center gap-2 pl-2 border-l border-[#2A3644] text-xs font-mono text-[#E8EDF4]">
                <Terminal className="w-3.5 h-3.5 text-[#4C8DFF]" />
                <span>CloudCompile Studio — {codeSnippets[activeLangTab].filename}</span>
              </div>
            </div>

            {/* Language Switcher Tabs */}
            <div className="flex items-center gap-1 bg-[#0D1117] p-0.5 rounded border border-[#2A3644] text-xs font-mono">
              {(['java', 'python', 'cpp'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveLangTab(lang)}
                  className={`px-3 py-1 rounded text-xs transition-colors cursor-pointer ${
                    activeLangTab === lang
                      ? 'bg-[#1C2632] text-[#4C8DFF] font-semibold border border-[#2A3644]'
                      : 'text-[#A4B0C0] hover:text-[#E8EDF4]'
                  }`}
                >
                  {lang === 'cpp' ? 'C++17' : lang === 'java' ? 'Java 21' : 'Python 3.12'}
                </button>
              ))}
            </div>
          </div>

          {/* IDE Panes: Editor on Left, Console & Analysis on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[340px]">
            {/* Editor Pane */}
            <div className="lg:col-span-7 bg-[#0D1117] border-b lg:border-b-0 lg:border-r border-[#2A3644] flex flex-col justify-between p-4 font-mono text-xs">
              <div>
                <div className="flex items-center justify-between text-[11px] text-[#A4B0C0] pb-2 mb-3 border-b border-[#2A3644]">
                  <div className="flex items-center gap-2">
                    <span className="text-[#E8EDF4] font-medium">{codeSnippets[activeLangTab].filename}</span>
                    <span className="text-[10px] text-[#A4B0C0]">({codeSnippets[activeLangTab].langName})</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#3FB950] text-[11px]">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Compiler Ready</span>
                  </div>
                </div>

                {/* Numbered Code Lines */}
                <div className="space-y-1">
                  {codeSnippets[activeLangTab].lines.map((line) => (
                    <div
                      key={line.num}
                      className={`flex items-center gap-3 px-1 rounded ${
                        line.highlight ? 'bg-[#1C2632] text-[#4C8DFF] border-l-2 border-[#4C8DFF]' : 'text-[#E8EDF4]'
                      }`}
                    >
                      <span className="w-5 text-right text-[#A4B0C0]/60 select-none">{line.num}</span>
                      <span className="whitespace-pre">{line.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Editor Bottom Bar */}
              <div className="mt-4 pt-2 border-t border-[#2A3644] flex items-center justify-between text-[11px] text-[#A4B0C0]">
                <span>Spaces: 4 · UTF-8</span>
                <span className="text-[#43B8A5]">Step 5 of 7 Active</span>
              </div>
            </div>

            {/* Console & Diagnostics Pane */}
            <div className="lg:col-span-5 bg-[#111820] p-4 flex flex-col justify-between font-mono text-xs">
              <div>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#2A3644] text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#E8EDF4]">
                    <Terminal className="w-3.5 h-3.5 text-[#3FB950]" />
                    <span>Sandbox Console (stdout)</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#161D26] text-[#3FB950] border border-[#2A3644]">
                    Exit: 0
                  </span>
                </div>

                <div className="bg-[#0D1117] rounded p-3 text-[#A4B0C0] border border-[#2A3644] min-h-[140px] whitespace-pre-line leading-relaxed">
                  {codeSnippets[activeLangTab].stdout}
                </div>
              </div>

              {/* Telemetry and Diagnostics Strip */}
              <div className="mt-4 pt-3 border-t border-[#2A3644] space-y-2">
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-[#161D26] p-2 rounded border border-[#2A3644]">
                    <span className="text-[#A4B0C0] block text-[10px]">EXECUTION TIME</span>
                    <span className="text-[#E8EDF4] font-semibold">{codeSnippets[activeLangTab].time}</span>
                  </div>
                  <div className="bg-[#161D26] p-2 rounded border border-[#2A3644]">
                    <span className="text-[#A4B0C0] block text-[10px]">MEMORY USED</span>
                    <span className="text-[#E8EDF4] font-semibold">{codeSnippets[activeLangTab].memory}</span>
                  </div>
                </div>

                <div className="bg-[#161D26] p-2 rounded border border-[#2A3644] flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#A4B0C0]">
                    <Sparkles className="w-3.5 h-3.5 text-[#4C8DFF]" />
                    <span>Groq Explainer</span>
                  </div>
                  <span className="text-[#43B8A5] text-[10px]">O(N log N) Average</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-16 px-6 max-w-6xl mx-auto border-t border-[#2A3644] bg-[#111820]/40">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-mono text-[#4C8DFF] uppercase tracking-wider">Features</span>
          <h2 className="text-2xl font-semibold text-[#E8EDF4] mt-1 mb-2 tracking-tight">
            Integrated Tools for Rigorous Software Engineering
          </h2>
          <p className="text-xs text-[#A4B0C0] leading-relaxed">
            Every capability is connected to the real execution sandbox, visual state engines, and hosted AI inference.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon
            return (
              <div
                key={idx}
                className="bg-[#161D26] border border-[#2A3644] rounded-md p-5 hover:border-[#4C8DFF]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded bg-[#1C2632] border border-[#2A3644] flex items-center justify-center text-[#4C8DFF]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1C2632] text-[#43B8A5] border border-[#2A3644]">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#E8EDF4] mb-2">{feat.title}</h3>
                  <p className="text-xs text-[#A4B0C0] leading-relaxed mb-4">{feat.description}</p>
                </div>
                <div className="pt-2 border-t border-[#2A3644]/60 flex items-center gap-1 text-[11px] font-mono text-[#4C8DFF]">
                  <span>Operational</span>
                  <CheckCircle2 className="w-3 h-3 text-[#3FB950]" />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Technical Architecture Section */}
      <section id="architecture" className="py-16 px-6 max-w-6xl mx-auto border-t border-[#2A3644]">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded bg-[#161D26] border border-[#2A3644] text-[10px] font-mono text-[#43B8A5] mb-2">
            <Network className="w-3 h-3 text-[#43B8A5]" />
            <span>VERIFIED SUBSYSTEM ARCHITECTURE</span>
          </div>
          <h2 className="text-2xl font-semibold text-[#E8EDF4] tracking-tight mb-2">
            How Code Travels Through CloudCompile
          </h2>
          <p className="text-xs text-[#A4B0C0] leading-relaxed">
            From the browser to isolated Linux container sandboxes and back. Designed for deterministic execution,
            security, and high-concurrency queueing.
          </p>
        </div>

        {/* Architecture Node Sequence */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
          {architectureFlow.map((node, idx) => (
            <div
              key={node.step}
              className="bg-[#111820] border border-[#2A3644] rounded-md p-4 flex flex-col justify-between relative"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#4C8DFF] mb-2">
                  <span className="font-bold">{node.step}</span>
                  <span className="text-[10px] text-[#A4B0C0]">{idx < 4 ? '→' : '✓'}</span>
                </div>
                <h4 className="text-xs font-semibold text-[#E8EDF4] mb-1">{node.title}</h4>
                <div className="text-[10px] font-mono text-[#43B8A5] mb-2">{node.tech}</div>
                <p className="text-[11px] text-[#A4B0C0] leading-relaxed">{node.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* System Topology Specs */}
        <div className="mt-6 p-4 rounded-md bg-[#161D26] border border-[#2A3644] grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
          <div>
            <span className="text-[#A4B0C0] block text-[10px]">PERSISTENCE</span>
            <span className="text-[#E8EDF4] font-medium">PostgreSQL 16 Engine</span>
          </div>
          <div>
            <span className="text-[#A4B0C0] block text-[10px]">QUEUE ENGINE</span>
            <span className="text-[#E8EDF4] font-medium">RabbitMQ AMQP Broker</span>
          </div>
          <div>
            <span className="text-[#A4B0C0] block text-[10px]">EXECUTION HOST</span>
            <span className="text-[#E8EDF4] font-medium">Docker Linux Sandbox</span>
          </div>
          <div>
            <span className="text-[#A4B0C0] block text-[10px]">AI PROVIDER</span>
            <span className="text-[#E8EDF4] font-medium">Groq Llama Hosted API</span>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-14 px-6 max-w-6xl mx-auto">
        <div className="rounded-lg bg-[#111820] border border-[#2A3644] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl text-left">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#E8EDF4] mb-2 tracking-tight">
              Start Writing Code in CloudCompile
            </h2>
            <p className="text-xs text-[#A4B0C0] leading-relaxed">
              Launch the Code Studio immediately to compile without registration, or create a free account to persist
              snippets and review previous submissions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('/ide')}
              className="bg-[#4C8DFF] hover:bg-[#3B7BE8] text-white font-medium px-4 py-2 rounded text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-none"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Launch Code Studio</span>
            </button>
            {!user && (
              <button
                onClick={() => onNavigate('/signup')}
                className="bg-[#161D26] hover:bg-[#1C2632] text-[#E8EDF4] border border-[#2A3644] font-medium px-4 py-2 rounded text-xs transition-colors flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Technical Footer */}
      <footer className="border-t border-[#2A3644] bg-[#0D1117] py-10 px-6 font-sans">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded bg-[#161D26] border border-[#2A3644] flex items-center justify-center text-[#4C8DFF]">
                <Terminal className="w-3 h-3" />
              </div>
              <span className="text-sm font-semibold text-[#E8EDF4] tracking-tight">CloudCompile</span>
            </div>
            <p className="text-xs text-[#A4B0C0] max-w-sm leading-relaxed mb-3">
              Multi-language execution engine and visual algorithm laboratory.
            </p>
            <p className="text-[11px] font-mono text-[#A4B0C0]">
              Spring Boot · Docker · RabbitMQ · PostgreSQL · React 19
            </p>
          </div>

          <div>
            <h4 className="text-xs font-mono font-semibold text-[#E8EDF4] uppercase tracking-wider mb-2.5">Workspace</h4>
            <ul className="space-y-1.5 text-xs text-[#A4B0C0]">
              <li>
                <button onClick={() => onNavigate('/ide')} className="hover:text-[#E8EDF4] transition-colors cursor-pointer">
                  Code Studio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/ide?tab=dsa')} className="hover:text-[#E8EDF4] transition-colors cursor-pointer">
                  DSA Visualizer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/ide?tab=trace')} className="hover:text-[#E8EDF4] transition-colors cursor-pointer">
                  Execution Tracing
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono font-semibold text-[#E8EDF4] uppercase tracking-wider mb-2.5">Account</h4>
            <ul className="space-y-1.5 text-xs text-[#A4B0C0]">
              {user ? (
                <>
                  <li className="font-mono text-xs text-[#E8EDF4]">{user.username}</li>
                  <li>
                    <button onClick={onLogout} className="hover:text-[#F85149] transition-colors cursor-pointer">
                      Sign Out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <button onClick={() => onNavigate('/login')} className="hover:text-[#E8EDF4] transition-colors cursor-pointer">
                      Sign In
                    </button>
                  </li>
                  <li>
                    <button onClick={() => onNavigate('/signup')} className="hover:text-[#E8EDF4] transition-colors cursor-pointer">
                      Create Account
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 border-t border-[#2A3644] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#A4B0C0] font-mono">
          <span>© {new Date().getFullYear()} CloudCompile. Real backend execution engine.</span>
          <span className="mt-2 sm:mt-0 text-[#43B8A5]">Engineering Platform</span>
        </div>
      </footer>
    </div>
  )
}
