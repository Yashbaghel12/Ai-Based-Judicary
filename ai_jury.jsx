import { useState, useRef } from "react";

const JURORS = [
  { id: 1, name: "Judge GPT-4o", role: "Legal Analyst", avatar: "JG", color: "#185FA5", bg: "#E6F1FB" },
  { id: 2, name: "Dr. Gemini", role: "Forensic Expert", avatar: "DG", color: "#3B6D11", bg: "#EAF3DE" },
  { id: 3, name: "Prof. Claude", role: "Ethics Reviewer", avatar: "PC", color: "#533AB7", bg: "#EEEDFE" },
  { id: 4, name: "Agent Mistral", role: "Risk Assessor", avatar: "AM", color: "#993C1D", bg: "#FAECE7" },
  { id: 5, name: "Justice Llama", role: "Precedent Researcher", avatar: "JL", color: "#993556", bg: "#FBEAF0" },
  { id: 6, name: "Adv. Falcon", role: "Defense Counsel", avatar: "AF", color: "#0F6E56", bg: "#E1F5EE" },
  { id: 7, name: "Insp. Grok", role: "Pattern Detector", avatar: "IG", color: "#854F0B", bg: "#FAEEDA" },
  { id: 8, name: "Cmdr. Phi", role: "Data Scientist", avatar: "CP", color: "#A32D2D", bg: "#FCEBEB" },
  { id: 9, name: "Ens. Cohere", role: "Compliance Checker", avatar: "EC", color: "#185FA5", bg: "#E6F1FB" },
  { id: 10, name: "Mag. Yi", role: "Cultural Analyst", avatar: "MY", color: "#534AB7", bg: "#EEEDFE" },
  { id: 11, name: "Ref. Qwen", role: "Financial Examiner", avatar: "RQ", color: "#3B6D11", bg: "#EAF3DE" },
  { id: 12, name: "Sen. PaLM", role: "Process Auditor", avatar: "SP", color: "#993C1D", bg: "#FAECE7" },
  { id: 13, name: "Arb. Titan", role: "Arbitration Lead", avatar: "AT", color: "#0F6E56", bg: "#E1F5EE" },
  { id: 14, name: "Exec. Bloom", role: "Executive Review", avatar: "EB", color: "#993556", bg: "#FBEAF0" },
  { id: 15, name: "Juror Vicuna", role: "Social Impact Analyst", avatar: "JV", color: "#854F0B", bg: "#FAEEDA" },
  { id: 16, name: "Insp. Orca", role: "Communication Analyst", avatar: "IO", color: "#A32D2D", bg: "#FCEBEB" },
  { id: 17, name: "Adv. MPT", role: "Technical Examiner", avatar: "AM2", color: "#185FA5", bg: "#E6F1FB" },
  { id: 18, name: "Ref. Dolly", role: "HR & Policy Auditor", avatar: "RD", color: "#534AB7", bg: "#EEEDFE" },
  { id: 19, name: "Dr. Flan", role: "Root Cause Analyst", avatar: "DF", color: "#3B6D11", bg: "#EAF3DE" },
  { id: 20, name: "Chief Starcoder", role: "Systems & Code Review", avatar: "CS", color: "#993C1D", bg: "#FAECE7" },
];

export default function AIJury() {
  const [report, setReport] = useState("");
  const [verdicts, setVerdicts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("idle");
  const abortRef = useRef(false);

  const callClaude = async (prompt) => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await res.json();
    return data.content?.map(b => b.text || "").join("") || "";
  };

  const parseJSON = (text) => {
    try {
      const clean = text.replace(/```json|```/g, "").trim();
      return JSON.parse(clean);
    } catch {
      return null;
    }
  };

  const runJury = async () => {
    if (!report.trim()) return;
    abortRef.current = false;
    setLoading(true);
    setVerdicts([]);
    setSummary(null);
    setProgress(0);
    setPhase("deliberating");

    const results = [];

    for (let i = 0; i < JURORS.length; i++) {
      if (abortRef.current) break;
      const juror = JURORS[i];
      setProgress(Math.round(((i) / JURORS.length) * 90));

      const prompt = `You are ${juror.name}, an AI juror specialized as a "${juror.role}". 
You are part of a 20-member AI Jury reviewing an incident/complaint report.

REPORT:
"""
${report}
"""

Your task: Analyze this report from your specialty perspective.

Respond ONLY with a valid JSON object, no markdown, no extra text:
{
  "remark": "Your professional remark on the situation (2-3 sentences, from your specialty angle)",
  "primaryFault": "Name or role of the party MOST at fault",
  "faultBreakdown": [
    {"party": "PartyName or Role", "percent": NUMBER},
    {"party": "AnotherParty", "percent": NUMBER}
  ],
  "severity": "low|medium|high|critical",
  "verdict": "guilty|not guilty|partially guilty|inconclusive"
}
Note: faultBreakdown percentages must sum to exactly 100.`;

      try {
        const raw = await callClaude(prompt);
        const parsed = parseJSON(raw);
        if (parsed) {
          results.push({ juror, ...parsed });
          setVerdicts([...results]);
        }
      } catch (e) {
        console.error(e);
      }
    }

    // Final summary
    if (!abortRef.current && results.length > 0) {
      setPhase("summarizing");
      setProgress(92);

      const allFaults = {};
      results.forEach(r => {
        r.faultBreakdown?.forEach(f => {
          const key = f.party?.trim();
          if (key) allFaults[key] = (allFaults[key] || 0) + f.percent;
        });
      });

      const faultEntries = Object.entries(allFaults)
        .map(([party, total]) => ({ party, avgPercent: Math.round(total / results.length) }))
        .sort((a, b) => b.avgPercent - a.avgPercent);

      const counts = { guilty: 0, "not guilty": 0, "partially guilty": 0, inconclusive: 0 };
      results.forEach(r => { if (r.verdict) counts[r.verdict] = (counts[r.verdict] || 0) + 1; });

      const topVerdict = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const sevMap = { low: 1, medium: 2, high: 3, critical: 4 };
      const avgSev = results.reduce((s, r) => s + (sevMap[r.severity] || 2), 0) / results.length;
      const sevLabel = avgSev >= 3.5 ? "critical" : avgSev >= 2.5 ? "high" : avgSev >= 1.5 ? "medium" : "low";

      setSummary({ faultBreakdown: faultEntries, verdictCounts: counts, finalVerdict: topVerdict, severity: sevLabel, totalJurors: results.length });
      setProgress(100);
    }

    setLoading(false);
    setPhase("done");
  };

  const sevColor = { low: "#3B6D11", medium: "#854F0B", high: "#993C1D", critical: "#A32D2D" };
  const sevBg = { low: "#EAF3DE", medium: "#FAEEDA", high: "#FAECE7", critical: "#FCEBEB" };
  const verdictColor = { guilty: "#A32D2D", "not guilty": "#3B6D11", "partially guilty": "#854F0B", inconclusive: "#5F5E5A" };

  return (
    <div style={{ fontFamily: "var(--font-sans, system-ui)", maxWidth: 820, margin: "0 auto", padding: "1.5rem 1rem" }}>
      <h2 style={{ sr: "only", position: "absolute", opacity: 0 }}>AI Jury — Incident Report Analysis</h2>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: "1.5rem" }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#EEEDFE", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <i className="ti ti-gavel" style={{ fontSize: 24, color: "#534AB7" }} aria-hidden="true" />
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 500, color: "var(--text-primary)" }}>AI Jury Panel</div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>20 specialized AI jurors · Fault analysis · Verdicts</div>
        </div>
      </div>

      {/* Input */}
      <div style={{ background: "var(--surface-2)", border: "0.5px solid var(--border)", borderRadius: 12, padding: "1.25rem", marginBottom: "1rem" }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>Submit your incident/complaint report</label>
        <textarea
          value={report}
          onChange={e => setReport(e.target.value)}
          placeholder="Paste your incident report, complaint, case summary, or situation description here. The jury will analyze who is at fault and by what percentage..."
          style={{ width: "100%", minHeight: 130, resize: "vertical", fontSize: 14, lineHeight: 1.6, padding: "10px 12px", borderRadius: 8, border: "0.5px solid var(--border)", background: "var(--surface-1)", color: "var(--text-primary)", boxSizing: "border-box" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{report.length} characters · {JURORS.length} jurors will deliberate</span>
          <button
            onClick={runJury}
            disabled={loading || !report.trim()}
            style={{ padding: "9px 22px", borderRadius: 8, border: "0.5px solid #534AB7", background: loading ? "var(--surface-1)" : "#534AB7", color: loading ? "var(--text-muted)" : "#fff", fontSize: 14, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer" }}
          >
            {loading ? "Deliberating…" : "Summon Jury ↗"}
          </button>
        </div>
      </div>

      {/* Progress */}
      {loading && (
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-secondary)", marginBottom: 6 }}>
            <span>{phase === "summarizing" ? "Compiling final verdict…" : `Juror ${verdicts.length} of ${JURORS.length} deliberating…`}</span>
            <span>{progress}%</span>
          </div>
          <div style={{ height: 4, background: "var(--surface-1)", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress}%`, background: "#534AB7", borderRadius: 4, transition: "width 0.4s ease" }} />
          </div>
        </div>
      )}

      {/* Summary Card */}
      {summary && (
        <div style={{ background: "var(--surface-2)", border: "2px solid #534AB7", borderRadius: 12, padding: "1.25rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1rem" }}>
            <i className="ti ti-scale" style={{ fontSize: 20, color: "#534AB7" }} aria-hidden="true" />
            <span style={{ fontWeight: 500, fontSize: 16 }}>Jury's Final Verdict</span>
            <span style={{ marginLeft: "auto", padding: "3px 12px", borderRadius: 20, background: sevBg[summary.severity], color: sevColor[summary.severity], fontSize: 12, fontWeight: 500, textTransform: "capitalize" }}>{summary.severity} severity</span>
          </div>

          {/* Fault breakdown bar */}
          <div style={{ marginBottom: "1rem" }}>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 500 }}>Collective fault allocation (avg. across {summary.totalJurors} jurors)</div>
            {summary.faultBreakdown.slice(0, 6).map((f, i) => {
              const barColors = ["#534AB7", "#993C1D", "#0F6E56", "#854F0B", "#993556", "#185FA5"];
              return (
                <div key={i} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}>
                    <span style={{ color: "var(--text-primary)", fontWeight: i === 0 ? 500 : 400 }}>{f.party}{i === 0 ? " ⚠ primary fault" : ""}</span>
                    <span style={{ color: barColors[i], fontWeight: 500 }}>{f.avgPercent}%</span>
                  </div>
                  <div style={{ height: 6, background: "var(--surface-1)", borderRadius: 4 }}>
                    <div style={{ height: "100%", width: `${Math.min(f.avgPercent, 100)}%`, background: barColors[i], borderRadius: 4 }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Verdict tally */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {Object.entries(summary.verdictCounts).map(([v, n]) => (
              <div key={v} style={{ background: "var(--surface-1)", borderRadius: 8, padding: "10px", textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 500, color: verdictColor[v] || "var(--text-primary)" }}>{n}</div>
                <div style={{ fontSize: 11, color: "var(--text-secondary)", textTransform: "capitalize" }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12, padding: "10px 14px", background: "#EEEDFE", borderRadius: 8, display: "flex", alignItems: "center", gap: 8 }}>
            <i className="ti ti-gavel" style={{ fontSize: 16, color: "#534AB7" }} aria-hidden="true" />
            <span style={{ fontSize: 13, color: "#3C3489", fontWeight: 500 }}>Majority verdict: <span style={{ textTransform: "capitalize" }}>{summary.finalVerdict}</span> — primary fault rests with <strong>{summary.faultBreakdown[0]?.party}</strong> ({summary.faultBreakdown[0]?.avgPercent}%)</span>
          </div>
        </div>
      )}

      {/* Individual Juror Cards */}
      {verdicts.length > 0 && (
        <div>
          <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 12 }}>
            <i className="ti ti-users" style={{ fontSize: 16, verticalAlign: -2, marginRight: 6 }} aria-hidden="true" />
            Individual juror remarks ({verdicts.length} of {JURORS.length})
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {verdicts.map((v, idx) => (
              <div key={v.juror.id} style={{ background: "var(--surface-2)", border: "0.5px solid var(--border)", borderRadius: 12, padding: "1rem 1.25rem" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ width: 40, height: 40, minWidth: 40, borderRadius: "50%", background: v.juror.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500, color: v.juror.color }}>
                    {v.juror.avatar}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 500, fontSize: 14, color: "var(--text-primary)" }}>{v.juror.name}</span>
                      <span style={{ fontSize: 11, color: "var(--text-muted)", background: "var(--surface-1)", padding: "2px 8px", borderRadius: 20, border: "0.5px solid var(--border)" }}>{v.juror.role}</span>
                      <span style={{ marginLeft: "auto", fontSize: 11, padding: "2px 8px", borderRadius: 20, background: sevBg[v.severity] || "var(--surface-1)", color: sevColor[v.severity] || "var(--text-secondary)", textTransform: "capitalize" }}>{v.severity}</span>
                      <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: "var(--surface-1)", color: verdictColor[v.verdict] || "var(--text-secondary)", border: "0.5px solid var(--border)", textTransform: "capitalize" }}>{v.verdict}</span>
                    </div>

                    <p style={{ fontSize: 13, color: "var(--text-primary)", lineHeight: 1.6, margin: "0 0 10px" }}>{v.remark}</p>

                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 6 }}>
                      <i className="ti ti-alert-triangle" style={{ fontSize: 14, verticalAlign: -2, marginRight: 4 }} aria-hidden="true" />
                      Primary fault: <strong style={{ color: "var(--text-primary)" }}>{v.primaryFault}</strong>
                    </div>

                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {v.faultBreakdown?.map((f, fi) => (
                        <span key={fi} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: fi === 0 ? v.juror.bg : "var(--surface-1)", color: fi === 0 ? v.juror.color : "var(--text-secondary)", border: "0.5px solid var(--border)", fontWeight: fi === 0 ? 500 : 400 }}>
                          {f.party} — {f.percent}%
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && verdicts.length === 0 && (
        <div style={{ textAlign: "center", padding: "3rem 1rem", color: "var(--text-muted)" }}>
          <i className="ti ti-gavel" style={{ fontSize: 40, display: "block", marginBottom: 12 }} aria-hidden="true" />
          <div style={{ fontSize: 14 }}>Submit a report to convene the jury</div>
        </div>
      )}
    </div>
  );
}
