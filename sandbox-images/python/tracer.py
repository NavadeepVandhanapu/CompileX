"""
CloudCompile — Python Execution Tracer
Implements bounded line-by-line tracing via sys.settrace.
Capped at MAX_TRACE_STEPS to protect against unbounded execution traces.
"""
import sys
import json
import inspect

MAX_STEPS = 1000
MAX_STR_LEN = 128

steps = []
stdout_buffer = []

def safe_repr(val):
    try:
        r = repr(val)
        if len(r) > MAX_STR_LEN:
            return r[:MAX_STR_LEN] + "..."
        return r
    except Exception:
        return "<unprintable>"

def trace_dispatch(frame, event, arg):
    if len(steps) >= MAX_STEPS:
        return None  # Stop tracing once capped

    # Filter out system and tracing library files
    code = frame.f_code
    filename = code.co_filename
    if filename != "main.py" and not filename.endswith("/main.py"):
        return trace_dispatch

    lineno = frame.f_lineno
    event_type = event.upper()

    # Capture stack frames
    call_stack = []
    curr = frame
    depth = 0
    while curr and depth < 10:
        if curr.f_code.co_filename == "main.py" or curr.f_code.co_filename.endswith("/main.py"):
            locals_copy = []
            for k, v in curr.f_locals.items():
                if not k.startswith("__"):
                    locals_copy.append({
                        "name": str(k),
                        "type": type(v).__name__,
                        "value": safe_repr(v)
                    })
            call_stack.append({
                "functionName": curr.f_code.co_name,
                "fileName": "main.py",
                "lineNumber": curr.f_lineno,
                "localVariables": locals_copy
            })
        curr = curr.f_back
        depth += 1

    steps.append({
        "stepIndex": len(steps),
        "lineNumber": lineno,
        "eventType": event_type,
        "callStack": call_stack,
        "stdoutDelta": ""
    })

    return trace_dispatch

def run_traced(target_script):
    sys.settrace(trace_dispatch)
    try:
        with open(target_script, "r", encoding="utf-8") as f:
            code = compile(f.read(), target_script, "exec")
            globs = {"__name__": "__main__", "__file__": target_script}
            exec(code, globs)
    except Exception as e:
        sys.settrace(None)
        raise e
    finally:
        sys.settrace(None)
        with open("trace.json", "w", encoding="utf-8") as out:
            json.dump({
                "totalSteps": len(steps),
                "truncated": len(steps) >= MAX_STEPS,
                "steps": steps
            }, out)

if __name__ == "__main__":
    if len(sys.argv) > 1:
        run_traced(sys.argv[1])
