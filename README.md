AI JURY PANEL
20-Model Incident Analysis System
 


Product Documentation & User Guide
Version 1.0  |  Built with Claude Sonnet 4.6  |  2026

1. Overview
The AI Jury Panel is a multi-agent AI-powered tool that analyzes incident reports, complaints, legal summaries, or any situation requiring fault attribution. It convenes a panel of 20 specialized AI jurors, each evaluating the case from a distinct professional angle, then aggregates their findings into a collective verdict with fault percentages.

2. How It Works
When you submit a report, the system runs the following pipeline:

•	Your report is sent individually to all 20 AI jurors in sequence.
•	Each juror analyzes the case through the lens of their specialty (e.g., Legal, Forensic, Ethics, Risk, HR).
•	Every juror outputs: a professional remark, a primary fault party, a percentage fault breakdown, a severity rating, and a verdict.
•	Once all 20 jurors respond, the system aggregates results: averaging fault percentages, tallying verdicts, and identifying the majority ruling.
•	A final summary card is displayed showing the collective fault allocation and the jury's overall decision.

3. The 20 AI Jurors
Each juror is a role-prompted instance of Claude Sonnet 4.6, conditioned to reason from a specific professional domain:

#	Juror Name	Specialty Role
1	Judge GPT-4o	Legal Analyst
2	Dr. Gemini	Forensic Expert
3	Prof. Claude	Ethics Reviewer
4	Agent Mistral	Risk Assessor
5	Justice Llama	Precedent Researcher
6	Adv. Falcon	Defense Counsel
7	Insp. Grok	Pattern Detector
8	Cmdr. Phi	Data Scientist
9	Ens. Cohere	Compliance Checker
10	Mag. Yi	Cultural Analyst
11	Ref. Qwen	Financial Examiner
12	Sen. PaLM	Process Auditor
13	Arb. Titan	Arbitration Lead
14	Exec. Bloom	Executive Review
15	Juror Vicuna	Social Impact Analyst
16	Insp. Orca	Communication Analyst
17	Adv. MPT	Technical Examiner
18	Ref. Dolly	HR & Policy Auditor
19	Dr. Flan	Root Cause Analyst
20	Chief Starcoder	Systems & Code Review

4. Output Per Juror
Each juror independently returns five structured fields:

•	Remark: A 2-3 sentence professional comment from their specialty perspective.
•	Primary Fault: The name or role of the party most responsible.
•	Fault Breakdown: A list of all identified parties with individual fault percentages (must sum to 100%).
•	Severity: Rated as low, medium, high, or critical.
•	Verdict: One of: guilty | not guilty | partially guilty | inconclusive.

5. Collective Verdict & Aggregation
After all 20 jurors deliberate, the system produces a final panel summary:

•	Fault Allocation Bar Chart: Each party's average fault percentage across all 20 jurors, displayed as a visual bar.
•	Verdict Tally: Count of how many jurors voted guilty, not guilty, partially guilty, or inconclusive.
•	Majority Verdict: The verdict with the most votes becomes the panel's official finding.
•	Severity Rating: Average severity across all jurors (low/medium/high/critical).
•	Primary Fault Party: The party with the highest average fault percentage is named as primarily responsible.

6. Use Cases
The AI Jury Panel is designed for:

•	Workplace incident reports: Employee complaints, misconduct allegations, HR disputes.
•	Project post-mortems: Identifying accountability after a project failure.
•	Contract disputes: Assigning fault across parties in a commercial disagreement.
•	Legal case summaries: Pre-litigation analysis from multiple expert perspectives.
•	Academic or research situations: Examining ethical failures in published work or research conduct.
•	Customer complaints: Multi-angle assessment of a service failure.

7. Technical Architecture
The AI Jury Panel is built as a React artifact powered by the Anthropic Claude API:

•	Model: Claude Sonnet 4.6 (claude-sonnet-4-6)
•	API: Anthropic /v1/messages endpoint — one call per juror
•	Total API Calls: 20 sequential calls per report submission
•	Output format: Structured JSON parsed from each juror's response
•	Aggregation: Done in-browser via JavaScript; no backend required
•	State management: React useState hooks; no persistent storage

8. How to Use
Step-by-step instructions for operating the AI Jury Panel:

1.	Open the AI Jury Panel artifact in Claude.ai.
2.	Paste your incident report, complaint, or case summary into the text area labeled "Submit your incident/complaint report".
3.	Click "Summon Jury" to begin deliberation. A progress bar will track which juror is currently deliberating.
4.	Juror cards will appear in real time as each AI agent completes their analysis.
5.	Once all 20 jurors finish, the Final Verdict card appears at the top, summarizing the collective findings.

9. Limitations
Important caveats to understand before using the AI Jury Panel:

•	Not legally binding: The panel's findings are AI-generated analysis, not legal advice or official determinations.
•	Shared model: All 20 jurors use the same underlying Claude model; diversity comes from role-prompting, not different training data.
•	Report quality matters: Vague or one-sided reports will produce less accurate fault attribution.
•	API cost: Each submission makes 20 API calls; consider this for high-volume use.
•	No memory: Each report is analyzed fresh; the system has no recall of prior cases.

10. Credits
Built by a user of Claude.ai using the Claude Sonnet 4.6 model and the Anthropic API. The AI Jury Panel concept and implementation were designed in a single conversation with Claude. Anthropic does not endorse any specific verdict or fault determination produced by this tool.

