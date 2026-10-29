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
  Compass,
  Zap,
  Laptop
} from 'lucide-react'
import type { User } from '../../types'

interface LandingPageProps {
  user: User | null
  onNavigate: (route: string) => void
  onLogout?: () => void
}

export const LandingPage: React.FC<LandingPageProps> = ({ user, onNavigate, onLogout }) => {
  const [activeLangTab, setActiveLangTab] = useState<'java' | 'python' | 'cpp'>('java')

  const codeSnippets: Record<'java' | 'python' | 'cpp', { code: string; output: string }> = {
    java: {
      code: `public class Main {
    public static void main(String[] args) {
        int[] arr = { 64, 34, 25, 12, 22, 11, 90 };
        System.out.println("CloudCompile: Sandboxed Java 21");
        System.out.printf("Array elements count: %d\\n", arr.length);
    }
}`,
      output: `CloudCompile: Sandboxed Java 21\nArray elements count: 7\n[Execution completed in 0.42s · Exit code 0]`
    },
    python: {
      code: `def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quick_sort(left) + middle + quick_sort(right)

print("Sorted:", quick_sort([38, 27, 43, 3, 9, 82, 10]))`,
      output: `Sorted: [3, 9, 10, 27, 38, 43, 82]\n[Execution completed in 0.18s · Exit code 0]`
    },
    cpp: {
      code: `#include <iostream>
#include <vector>
#include <numeric>

int main() {
    std::vector<int> nums = {10, 20, 30, 40, 50};
    int sum = std::accumulate(nums.begin(), nums.end(), 0);
    std::cout << "Sum of elements: " << sum << std::endl;
    return 0;
}`,
      output: `Sum of elements: 150\n[Execution completed in 0.25s · Exit code 0]`
    }
  }

  const features = [
    {
      icon: Code2,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10 border-indigo-500/20',
      title: 'Online Code Compiler',
      description: 'Write, compile, and run code in Java, Python, C, and C++ with standard I/O support, real-time diagnostics, and compiler feedback.'
    },
    {
      icon: ShieldCheck,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
      title: 'Secure Container Sandboxing',
      description: 'Code executes in disposable, non-root Linux Docker containers with strict CPU, memory, timeout, and process limits.'
    },
    {
      icon: Layers,
      color: 'text-violet-400',
      bgColor: 'bg-violet-500/10 border-violet-500/20',
      title: 'DSA Visualizer',
      description: 'Interactive step-by-step visual demonstrations for sorting, searching, trees, and graph algorithms with speed control and state inspection.'
    },
    {
      icon: GitCommit,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10 border-cyan-500/20',
      title: 'Execution Tracing',
      description: 'Step through program statements backwards and forwards to observe call stacks, heap states, and active variable scopes.'
    },
    {
      icon: Sparkles,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
      title: 'Groq AI Code Explainer',
      description: 'Ultra-fast LLM explanations of syntax, runtime errors, algorithmic complexity, and optimizations with privacy-first data controls.'
    },
    {
      icon: FolderGit2,
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/10 border-pink-500/20',
      title: 'Saved Programs & History',
      description: 'Sign in to persist your programs, view timestamped execution logs, and retrieve previous submissions from any browser.'
    }
  ]

  return (
    <div className="min-h-screen w-full bg-[#0a0d14] text-slate-100 font-sans overflow-x-hidden selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0a0d14]/85 border-b border-slate-800/80 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 text-white cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-md border border-indigo-400/30 group-hover:scale-105 transition-transform">
              <Terminal className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-base font-bold tracking-tight">CloudCompile</span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <button
              onClick={() => onNavigate('/ide')}
              className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Code Studio</span>
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300 bg-slate-800/60 border border-slate-700/60 px-3 py-1.5 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="font-medium text-slate-200">{user.username}</span>
              </div>
              <button
                onClick={() => onNavigate('/ide')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <span>Open IDE</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1.5 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('/login')}
                className="text-xs font-medium text-slate-300 hover:text-white px-3.5 py-2 rounded-lg hover:bg-slate-800/50 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                onClick={() => onNavigate('/signup')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm hover:shadow-indigo-500/20 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Glow ambient backgrounds */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[200px] bg-violet-600/10 blur-[100px] rounded-full pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 text-xs font-medium mb-6 animate-fade-in">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          <span>Real Docker Sandbox Execution Engine</span>
          <span className="w-1 h-1 rounded-full bg-indigo-400"></span>
          <span className="text-slate-400">Java 21 · Python 3.12 · C++17</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.15] mb-6">
          Write Code.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-300">
            See It Run.
          </span>{' '}
          Understand Why.
        </h1>

        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed font-normal">
          An online coding workspace to compile programs, explore data structures and algorithms,
          trace execution step-by-step, and understand your code with AI-powered explanations.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center max-w-md">
          <button
            onClick={() => onNavigate('/ide')}
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium px-7 py-3.5 rounded-xl shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 text-sm transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Coding Free</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#features"
            className="w-full sm:w-auto bg-slate-900/80 hover:bg-slate-800/90 text-slate-300 hover:text-white border border-slate-800 font-medium px-6 py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4 text-slate-400" />
            <span>Explore Features</span>
          </a>
        </div>

        <p className="text-xs text-slate-500 mt-4 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>No credit card required. Public compilation available without login.</span>
        </p>

        {/* Product Preview Card */}
        <div className="mt-14 w-full max-w-5xl rounded-2xl bg-[#0c1017] border border-slate-800 shadow-2xl overflow-hidden text-left">
          {/* Mock Window Bar */}
          <div className="h-10 bg-[#10141e] border-b border-slate-800 px-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
              </div>
              <div className="ml-4 flex items-center gap-2 text-xs text-slate-400 bg-slate-900/60 px-3 py-1 rounded-md border border-slate-800">
                <Laptop className="w-3.5 h-3.5 text-indigo-400" />
                <span>CloudCompile Code Studio</span>
              </div>
            </div>

            {/* Language Selector in Preview */}
            <div className="flex items-center gap-1 bg-slate-950/60 p-0.5 rounded-lg border border-slate-800/80 text-[11px]">
              {(['java', 'python', 'cpp'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveLangTab(lang)}
                  className={`px-3 py-1 rounded font-mono transition-colors cursor-pointer ${
                    activeLangTab === lang
                      ? 'bg-indigo-600 text-white font-medium shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* IDE Window Body: Editor & Output side-by-side */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[320px]">
            {/* Code Editor Pane */}
            <div className="lg:col-span-7 p-4 bg-[#0a0d14] font-mono text-xs leading-relaxed text-slate-200 border-b lg:border-b-0 lg:border-r border-slate-800 overflow-x-auto">
              <div className="flex items-center justify-between text-[11px] text-slate-500 pb-2 mb-3 border-b border-slate-800/60">
                <span>
                  {activeLangTab === 'java' ? 'Main.java' : activeLangTab === 'python' ? 'main.py' : 'main.cpp'}
                </span>
                <span className="text-emerald-400 font-sans flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Ready
                </span>
              </div>
              <pre className="text-indigo-200/90 whitespace-pre font-mono text-[12px]">
                {codeSnippets[activeLangTab].code}
              </pre>
            </div>

            {/* Output & Visual Preview Pane */}
            <div className="lg:col-span-5 bg-[#0e131d] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 mb-3 border-b border-slate-800">
                  <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Live Sandbox Console</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                    status: 200 OK
                  </span>
                </div>
                <div className="bg-[#0a0d14] rounded-lg p-3 font-mono text-xs text-slate-300 border border-slate-800/80 min-h-[140px] whitespace-pre-line">
                  {codeSnippets[activeLangTab].output}
                </div>
              </div>

              {/* Tracing & AI Explainer pill indicators */}
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span>Execution Step Trace: 4 steps</span>
                </div>
                <div className="flex items-center gap-1 text-indigo-400 font-medium">
                  <Sparkles className="w-3 h-3" />
                  <span>Groq AI Ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-800/60">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Features</span>
          <h2 className="text-3xl font-bold text-white mt-2 mb-4 tracking-tight">
            Engineered for Modern Developers & Algorithm Learners
          </h2>
          <p className="text-sm text-slate-400">
            A comprehensive suite of developer tools combining real backend sandbox execution,
            interactive visual data structures, and state-of-the-art AI assistance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon
            return (
              <div
                key={idx}
                className="bg-[#0c1017] border border-slate-800/80 rounded-xl p-6 hover:border-slate-700 transition-all hover:-translate-y-0.5 shadow-sm group"
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center border ${feat.bgColor} mb-4`}
                >
                  <Icon className={`w-5 h-5 ${feat.color}`} />
                </div>
                <h3 className="text-base font-semibold text-white mb-2 group-hover:text-indigo-300 transition-colors">
                  {feat.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.description}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-6 max-w-7xl mx-auto border-t border-slate-800/60">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Workflow</span>
          <h2 className="text-3xl font-bold text-white mt-2 mb-4 tracking-tight">How CloudCompile Works</h2>
          <p className="text-sm text-slate-400">
            From the moment you hit Run to observing real sandboxed container output, execution takes milliseconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="bg-[#0c1017] border border-slate-800 rounded-xl p-6 relative flex flex-col items-start">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center mb-4">
              1
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Write or Paste Code</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Open the Code Studio editor. Choose your preferred language (Java, Python, C, or C++) and provide optional custom standard input.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-[#0c1017] border border-slate-800 rounded-xl p-6 relative flex flex-col items-start">
            <div className="w-8 h-8 rounded-full bg-violet-600 text-white font-bold text-xs flex items-center justify-center mb-4">
              2
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Execute in Isolated Sandbox</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your request is routed through RabbitMQ queues to disposable Linux containers with strict CPU, memory, and timeout safeguards.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-[#0c1017] border border-slate-800 rounded-xl p-6 relative flex flex-col items-start">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center mb-4">
              3
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Inspect, Trace & Understand</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Review standard output, examine DSA algorithm state animations, trace step-by-step executions, or trigger Groq AI for intelligent insights.
            </p>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-20 px-6 max-w-5xl mx-auto text-center">
        <div className="rounded-2xl bg-gradient-to-b from-indigo-950/40 to-[#0c1017] border border-indigo-500/30 p-10 sm:p-14 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[90px] rounded-full pointer-events-none" />
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight">
            Ready to Experience CloudCompile?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto mb-8 leading-relaxed">
            Jump directly into the workspace to write code immediately, or create a free account to save snippets and access persistent execution history.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('/ide')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-3 rounded-xl flex items-center gap-2 text-sm transition-all shadow-md cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              <span>Launch Code Studio</span>
            </button>
            {!user && (
              <button
                onClick={() => onNavigate('/signup')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-6 py-3 rounded-xl flex items-center gap-2 text-sm border border-slate-700 transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Free Account</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#090c12] py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center">
                <Terminal className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold text-white tracking-tight">CloudCompile</span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed mb-4">
              Real multi-language compiler with Docker sandbox execution, step-by-step tracing,
              interactive DSA visualizations, and Groq-powered AI assistance.
            </p>
            <p className="text-[11px] text-slate-500">
              © {new Date().getFullYear()} CloudCompile. Built with Spring Boot, Docker, and React.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Workspace</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('/ide')} className="hover:text-slate-200 transition-colors cursor-pointer">
                  Code Studio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/ide')} className="hover:text-slate-200 transition-colors cursor-pointer">
                  DSA Visualizer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/ide')} className="hover:text-slate-200 transition-colors cursor-pointer">
                  Execution Tracing
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/ide')} className="hover:text-slate-200 transition-colors cursor-pointer">
                  AI Code Explainer
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Account</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {user ? (
                <>
                  <li className="text-slate-300 font-medium">Logged in as {user.username}</li>
                  <li>
                    <button onClick={onLogout} className="hover:text-rose-400 transition-colors cursor-pointer">
                      Sign Out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <button onClick={() => onNavigate('/login')} className="hover:text-slate-200 transition-colors cursor-pointer">
                      Sign In
                    </button>
                  </li>
                  <li>
                    <button onClick={() => onNavigate('/signup')} className="hover:text-slate-200 transition-colors cursor-pointer">
                      Create Account
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  )
}
