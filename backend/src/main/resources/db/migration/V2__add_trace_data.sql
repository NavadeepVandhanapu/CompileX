-- CloudCompile Migration V2: Add trace_data column to execution_results table
-- Stores bounded JSON execution traces for step-by-step visualization

ALTER TABLE execution_results ADD COLUMN trace_data TEXT;
